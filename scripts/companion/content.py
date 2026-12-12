"""The authored teaching content of the companion (content/ch*.toml).

Used by build.py.  Reads the TOML files of the searched chapters, checks
every reference against the units found in the book, and returns

  extra units   misconceptions and applications, searched with the notes
  content       what the page needs: topics, hints, quiz, prerequisites,
                relations, the map of connections (nodes and edges), and
                the explanation style of every unit

An entry that names an id the book does not have is left out, with a
warning, so that a renamed id in the book never breaks the build.
"""

import re
import tomllib
from pathlib import Path

HERE = Path(__file__).resolve().parent
FOLDER = HERE / "content"

STYLE_BY_KIND = {
    "proof": "rigorous",
    "theorem": "rigorous",
    "figure": "geometric",
    "remark": "intuitive",
    "passage": "intuitive",
    "misconception": "intuitive",
    "application": "intuitive",
    "definition": "algebraic",
    "example": "algebraic",
}

GRAPH_KINDS = {"definition", "theorem", "remark", "example", "figure", "passage"}


def _strip_math(text):
    return " ".join(re.sub(r"\\[()\[\]]", " ", text).split())


def load(chapters, units, warn):
    """(extra_units, content) for the chapters that have a content file."""
    ids = {u["id"] for u in units}
    by_id = {}
    for u in units:
        by_id.setdefault(u["id"], u)

    content = {"topics": [], "hints": {}, "quiz": [], "prerequisites": {}, "relations": [],
               "misconceptions": [], "applications": [], "styles": {}, "graph": {}}
    extra = []

    def known(ref, where):
        if ref in ids:
            return True
        warn(f"{where}: no unit {ref!r} in the book; left out")
        return False

    for chapter in chapters:
        path = FOLDER / f"ch{chapter}.toml"
        if not path.exists():
            continue
        data = tomllib.loads(path.read_text(encoding="utf-8"))
        name = path.name

        topic_keys = set()
        for t in data.get("topic", []):
            t = dict(t)
            if any(x["key"] == t["key"] for x in content["topics"]):
                warn(f"{name} topic {t['key']!r}: the key is used by another chapter; left out")
                continue
            t["units"] = [r for r in t.get("units", []) if known(r, f"{name} topic {t['key']}")]
            t["chapter"] = int(chapter)
            content["topics"].append(t)
            topic_keys.add(t["key"])

        for h in data.get("hint", []):
            if known(h["example"], f"{name} hint") and len(h.get("hints", [])) >= 2:
                content["hints"][h["example"]] = h["hints"][:2]

        for q in data.get("quiz", []):
            ok = (len(q.get("choices", [])) >= 2 and len(q.get("feedback", [])) == len(q["choices"])
                  and 0 <= q.get("answer", -1) < len(q["choices"]) and q.get("topic") in topic_keys)
            if not ok:
                warn(f"{name} quiz {q.get('id')}: choices, feedback, answer or topic do not fit; left out")
                continue
            q = dict(q)
            q["review"] = [r for r in q.get("review", []) if known(r, f"{name} quiz {q['id']}")]
            q["chapter"] = int(chapter)
            content["quiz"].append(q)
        quiz_ids = {q["id"] for q in content["quiz"]}
        for q in content["quiz"]:
            if q.get("followup") and q["followup"] not in quiz_ids:
                warn(f"{name} quiz {q['id']}: follow-up {q['followup']!r} not found")
                q.pop("followup")

        for m in data.get("misconception", []):
            m = dict(m)
            m["refs"] = [r for r in m.get("refs", []) if known(r, f"{name} misconception {m['id']}")]
            content["misconceptions"].append(m)
            first = by_id.get(m["refs"][0]) if m["refs"] else None
            extra.append({
                "id": m["id"], "kind": "misconception", "label": "Common misconception",
                "title": "", "page": first["page"] if first else "", "sec": first.get("sec", "") if first else "",
                "section": first["section"] if first else "", "where": "",
                "html": "", "text": f"{m['claim']} {m['truth']}", "refs": m["refs"],
                "claim": m["claim"], "truth": m["truth"], "counterexample": m.get("counterexample", ""),
                "topic": m.get("topic", ""),
            })

        for a in data.get("application", []):
            a = dict(a)
            a["refs"] = [r for r in a.get("refs", []) if known(r, f"{name} application {a['id']}")]
            content["applications"].append(a)
            first = by_id.get(a["refs"][0]) if a["refs"] else None
            extra.append({
                "id": a["id"], "kind": "application", "label": "Application", "title": a["title"],
                "page": first["page"] if first else "", "sec": first.get("sec", "") if first else "",
                "section": first["section"] if first else "", "where": "",
                "html": "", "text": a["text"], "refs": a["refs"], "body": a["text"],
            })

        for p in data.get("prerequisite", []):
            needs = []
            for n in p.get("needs", []):
                if "id" in n and not known(n["id"], f"{name} prerequisite {p['section']}"):
                    continue
                needs.append(n)
            content["prerequisites"][p["section"]] = needs

        for r in data.get("relation", []):
            r = dict(r)
            r["items"] = [i for i in r.get("items", []) if "id" not in i or known(i["id"], f"{name} relation {r['title']}")]
            if len(r["items"]) >= 2:
                content["relations"].append(r)

        for style, listed in data.get("styles", {}).items():
            for ref in listed:
                if known(ref, f"{name} styles"):
                    content["styles"][ref] = style

    # Every unit gets a style: the authored one, or the guess from its kind.
    for u in list(units) + extra:
        content["styles"].setdefault(u["id"], STYLE_BY_KIND.get(u["kind"], "algebraic"))

    # Prerequisites found from cross-references into earlier chapters.
    sections = {}
    for u in units:
        sections.setdefault(u.get("sec", ""), []).append(u)
    chapter_of = {}
    for u in units:
        m = re.match(r"(\d+)", u.get("section", ""))
        if m:
            chapter_of[u["id"]] = int(m.group(1))
    auto = {}
    for sec, members in sections.items():
        own = {u["id"] for u in members}
        here = min((chapter_of.get(u["id"], 99) for u in members), default=99)
        found = []
        for u in members:
            for r in u.get("refs", []):
                if r in own or r in found or r not in by_id:
                    continue
                if chapter_of.get(r, 99) < here or (chapter_of.get(r) == here and by_id[r].get("sec") != sec):
                    found.append(r)
        auto[sec] = found
    content["prerequisites_auto"] = auto

    # The map of connections: nodes and edges from cross-references, proofs
    # and the authored relations.
    nodes, edges = {}, []
    for u in units:
        if u["kind"] not in GRAPH_KINDS or u.get("facet"):
            continue
        nodes[u["id"]] = {"label": u["label"], "title": u["title"], "kind": u["kind"], "page": u["page"]}
    for u in units:
        if u.get("facet"):
            continue
        source = u.get("anchor_parent") if u["kind"] == "proof" else u["id"]
        if source not in nodes:
            continue
        for r in u.get("refs", []):
            if r in nodes and r != source:
                edges.append([source, r, "uses"])
    for rel in content["relations"]:
        item_ids = [i["id"] for i in rel["items"] if "id" in i and i["id"] in nodes]
        for a, b in zip(item_ids, item_ids[1:]):
            edges.append([a, b, "equivalent" if rel["kind"] == "equivalent" else "leads-to"])
    seen, unique = set(), []
    for e in edges:
        key = (e[0], e[1], e[2])
        if key not in seen:
            seen.add(key)
            unique.append(e)
    content["graph"] = {"nodes": nodes, "edges": unique}
    return extra, content
