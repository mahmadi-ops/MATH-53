#!/usr/bin/env python3
"""Add the learning companion to the build of the complete book.

The companion is a panel beside the book.  It searches the notes (the parts
that answer a question, the examples like a problem), and it gives the hints,
quiz questions and other teaching content written for the notes
(content/chN.toml), practice problems and exact checks of computations.  It
never composes an answer of its own.  Everything runs in the reader's
browser: a small embedding model (bge-small-en-v1.5, about 34 MB) is served
from the site itself, no account and no key are needed, and nothing typed
leaves the device.

For now it is added to the complete book only (full/).  See
scripts/COMPANION.md.

    python3 scripts/companion/build.py --chapters 1 2 3   # output/full
    python3 scripts/companion/build.py --model-dir DIR    # model already on disk
    python3 scripts/companion/build.py --remove           # take it out

Run it after `pretext build --deploys` and before
scripts/unlist-full-book.py; scripts/build-site.sh does.  It

  1. cuts the chapters' pages into search units (extract.py) and reads the
     teaching content of those chapters (content.py),
  2. gets the model files (Hugging Face, at a fixed revision, checked against
     their published hashes) unless --model-dir gives them,
  3. embeds every unit with that model (embed.js, Node),
  4. writes the companion into full/companion/: the page, the index, the
     model, and the ONNX runtime's WebAssembly (transformers.js itself comes
     from the jsdelivr CDN, at the pinned version), and
  5. adds one <script> line to every page of full/ for the button.

Step 5 runs last, so a failure leaves no button behind; the folder is removed
too.  Exit status 1 on failure.
"""

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True   # no __pycache__ in the repository
import extract  # noqa: E402
import content as teaching  # noqa: E402

MODEL = "Xenova/bge-small-en-v1.5"
REVISION = "ea104dacec62c0de699686887e3f920caeb4f3e3"
DTYPE = "q8"
# path -> (size, kind, hash): "sha256" of the file for the ONNX weights (the
# Git LFS id), "git" (the Git blob id, SHA-1) for the small files.
MODEL_FILES = {
    "config.json": (683, "git", "0c4d86248983ce46dfc09a9091b6f56bb0224550"),
    "tokenizer.json": (711396, "git", "688882a79f44442ddc1f60d70334a7ff5df0fb47"),
    "tokenizer_config.json": (366, "git", "37fca74771bc76a8e01178ce3a6055a0995f8093"),
    "special_tokens_map.json": (125, "git", "a8b3208c2884c4efb86e49300fdd3dc877220cdf"),
    "onnx/model_quantized.onnx": (34014426, "sha256", "6c9c6101a956d62dfb5e7190c538226c0c5bb9cb27b651234b6df063ee7dbfe4"),
}
DTYPE_FILE = {"q8": "onnx/model_quantized.onnx", "fp32": "onnx/model.onnx"}

SITE_FILES = ["index.html", "companion.js", "companion.css", "core.js", "engine.js", "study.js", "explore.js", "editor.js", "mastery.js",
              "modes.js", "launcher.js", "shuffle.js", "construct.js", "figures.js"]
# The ONNX runtime's WebAssembly is served with the book.  transformers.js
# itself is loaded from the jsdelivr CDN (as MathJax is), at the version in
# package-lock.json: GitHub's secret scanning mistakes a string in its
# minified bundle for an API key and refuses the push to gh-pages.
RUNTIME = {
    "ort-wasm-simd-threaded.mjs": "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs",
    "ort-wasm-simd-threaded.wasm": "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
}
CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@{version}/dist/transformers.min.js"


def transformers_version():
    package = HERE / "node_modules" / "@huggingface" / "transformers" / "package.json"
    return json.loads(package.read_text(encoding="utf-8"))["version"]
FOLDER = "companion"
TAG = '<script data-companion="search" src="companion/launcher.js" defer></script>'


def say(text):
    print(f"companion: {text}", flush=True)


def full_build_dir():
    root = ET.parse(ROOT / "project.ptx").getroot()
    output = root.get("output-dir", "output")
    for target in root.iter("target"):
        if target.get("name") == "full":
            return ROOT / output / target.get("output-dir", "full")
    return ROOT / output / "full"


def chapter_list(chapters):
    """["1", "2"] -> "Chapters 1 and 2"; ["1", "2", "3"] -> "Chapters 1–3"."""
    n = sorted(int(c) for c in chapters)
    if len(n) == 1:
        return f"Chapter {n[0]}"
    if len(n) > 2 and n == list(range(n[0], n[-1] + 1)):
        return f"Chapters {n[0]}\u2013{n[-1]}"
    return "Chapters " + ", ".join(map(str, n[:-1])) + f" and {n[-1]}"


def git_blob_id(data):
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def verify(path, size, kind, expected):
    data = path.read_bytes()
    if len(data) != size:
        return f"{path.name}: {len(data)} bytes, expected {size}"
    got = hashlib.sha256(data).hexdigest() if kind == "sha256" else git_blob_id(data)
    if got != expected:
        return f"{path.name}: hash {got}, expected {expected}"
    return None


def fetch_model(dest):
    """Download the model files at the pinned revision and check them."""
    base = f"https://huggingface.co/{MODEL}/resolve/{REVISION}/"
    for rel, (size, kind, expected) in MODEL_FILES.items():
        target = dest / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists() and verify(target, size, kind, expected) is None:
            continue
        for attempt in range(3):
            try:
                with urllib.request.urlopen(base + rel, timeout=120) as response, open(target, "wb") as out:
                    shutil.copyfileobj(response, out)
                break
            except OSError as error:
                if attempt == 2:
                    raise RuntimeError(f"could not download {rel}: {error}")
                time.sleep(5)
        problem = verify(target, size, kind, expected)
        if problem:
            target.unlink()
            raise RuntimeError(f"downloaded file does not match: {problem}")


def copy_model(src, dest, dtype):
    """Copy model files from a folder laid out like the model's repository."""
    src = Path(src)
    if (src / MODEL).is_dir():
        src = src / MODEL
    files = [r for r in MODEL_FILES if not r.startswith("onnx/")] + [DTYPE_FILE[dtype]]
    for rel in files:
        if not (src / rel).exists():
            raise RuntimeError(f"no {rel} in {src}")
        (dest / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src / rel, dest / rel)
        if rel in MODEL_FILES:
            problem = verify(dest / rel, *MODEL_FILES[rel])
            if problem:
                say(f"note: {problem} (not the pinned file; fine for a local test)")


def ensure_node_modules():
    if (HERE / "node_modules" / "@huggingface" / "transformers").is_dir():
        return
    say("installing transformers.js (npm ci)")
    subprocess.run(["npm", "ci", "--no-audit", "--no-fund", "--ignore-scripts"], cwd=HERE, check=True)


def inject(site):
    """Put the button's <script> on every page of the book."""
    count = 0
    for page in sorted(site.glob("*.html")):
        text = page.read_text(encoding="utf-8")
        if 'data-companion="search"' in text:
            continue
        cut = text.rfind("</body>")
        if cut == -1:
            continue
        page.write_text(text[:cut] + TAG + "\n" + text[cut:], encoding="utf-8")
        count += 1
    return count


def remove(site):
    """Take the companion out of a build (folder and button)."""
    shutil.rmtree(site / FOLDER, ignore_errors=True)
    for page in site.glob("*.html"):
        text = page.read_text(encoding="utf-8")
        if TAG in text:
            page.write_text(text.replace(TAG + "\n", "").replace(TAG, ""), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--site", help="the build of the complete book (default: the `full` target's output folder)")
    parser.add_argument("--chapters", nargs="+", default=[str(c) for c in range(1, 11)], help="chapter numbers to search (default: 1 to 10)")
    parser.add_argument("--model-dir", help="take the model files from this folder instead of downloading them")
    parser.add_argument("--dtype", default=DTYPE, choices=sorted(DTYPE_FILE), help="model precision (default: q8)")
    parser.add_argument("--remove", action="store_true", help="take the companion out of the build and stop")
    args = parser.parse_args()

    site = Path(args.site).resolve() if args.site else full_build_dir()
    if not site.is_dir():
        print(f"No build of the complete book in {site}; run `pretext build full` first.", file=sys.stderr)
        return 1
    if args.remove:
        remove(site)
        say(f"removed from {site}")
        return 0

    out = site / FOLDER
    try:
        pages = extract.chapter_pages(site, set(args.chapters))
        if not pages:
            raise RuntimeError(f"no section page of chapter(s) {', '.join(args.chapters)} in {site}")
        units, titles = [], []
        for page in pages:
            found = extract.page_units(page)
            if found:
                units += found["units"]
                titles.append(f"{found['number']} {found['title']}")
        # The authored teaching content (content/ch*.toml): its
        # misconceptions and applications are searched with the notes.
        problems = []
        extra, taught = teaching.load(args.chapters, units, problems.append)
        for problem in problems:
            say(f"content: {problem}")
        units += extra
        kinds = {}
        for u in units:
            kinds[u["kind"]] = kinds.get(u["kind"], 0) + 1
        say(f"{len(pages)} sections, {len(units)} units ({', '.join(f'{n} {k}' for k, n in sorted(kinds.items()))})")
        say(f"teaching content: {len(taught['quiz'])} quiz questions, {len(taught['hints'])} hinted examples, "
            f"{len(taught['misconceptions'])} misconceptions, {len(taught['relations'])} relations, "
            f"{len(taught['explore'])} predict-explore-explain activities, {len([c for c in taught['construct'] if c.get('kind') != 'example'])} counterexample tasks, {len([c for c in taught['construct'] if c.get('kind') == 'example'])} examples to construct, "
            f"{len(taught['graph']['edges'])} connections")

        remove(site)
        out.mkdir(parents=True)
        model_dir = out / "model" / MODEL
        model_dir.mkdir(parents=True)
        if args.model_dir:
            copy_model(args.model_dir, model_dir, args.dtype)
        else:
            if args.dtype != DTYPE:
                raise RuntimeError("only the q8 model is downloaded; give --model-dir for another precision")
            say(f"downloading {MODEL} at {REVISION[:7]}")
            fetch_model(model_dir)

        # The exact arithmetic behind the checks and practice problems must
        # pass its tests before it is published.
        subprocess.run(["node", str(HERE / "engine-test.js")], check=True, stdout=subprocess.DEVNULL)
        # The checks against independent arithmetic, at random (third review).
        subprocess.run(["node", str(HERE / "independent-test.js")], check=True, stdout=subprocess.DEVNULL)
        # The checkers of "Construct a counterexample", and their comparison
        # with an independent implementation, at random.
        subprocess.run(["node", str(HERE / "construct-test.js")], check=True, stdout=subprocess.DEVNULL)
        subprocess.run([sys.executable, str(HERE / "construct-reference.py")], check=True, stdout=subprocess.DEVNULL)
        subprocess.run([sys.executable, str(HERE / "content-test.py")], check=True, stdout=subprocess.DEVNULL)
        ensure_node_modules()
        with tempfile.TemporaryDirectory() as tmp:
            units_path = Path(tmp) / "units.json"
            units_path.write_text(json.dumps({
                "chapters": args.chapters,
                "sections": titles,
                "macros": extract.macros(pages[0]),
                "built": time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime()),
                "revision": REVISION,
                "transformers": CDN.format(version=transformers_version()),
                "terms": extract.book_terms(site),
                "units": units,
            }), encoding="utf-8")
            subprocess.run(["node", str(HERE / "embed.js"), str(units_path), str(out / "index.json"),
                            str(out / "model"), args.dtype], check=True)

        (out / "content.json").write_text(json.dumps(taught), encoding="utf-8")
        for name in SITE_FILES:
            shutil.copyfile(HERE / "site" / name, out / name)
        launcher = out / "launcher.js"
        launcher.write_text(launcher.read_text(encoding="utf-8").replace("__SCOPE__", chapter_list(args.chapters)),
                            encoding="utf-8")
        (out / "vendor").mkdir()
        for name, rel in RUNTIME.items():
            shutil.copyfile(HERE / rel, out / "vendor" / name)
        pages_with_button = inject(site)
    except (RuntimeError, OSError, subprocess.CalledProcessError) as error:
        remove(site)
        print(f"companion: FAILED, the complete book is left without it: {error}", file=sys.stderr)
        return 1

    size = sum(p.stat().st_size for p in out.rglob("*") if p.is_file())
    say(f"added to {site.name}/{FOLDER}/ ({size / 1e6:.0f} MB) and to {pages_with_button} pages")
    return 0


if __name__ == "__main__":
    sys.exit(main())
