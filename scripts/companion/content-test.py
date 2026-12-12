"""Checks of the teaching content that a slip in wording could undo.

    python3 scripts/companion/content-test.py

Exit status 1 if a check fails.  build.py runs it before building.  (The
ids in the content are checked against the book by content.py at build
time; the arithmetic is tested by engine-test.js.)
"""

import sys
import tomllib
from pathlib import Path

FOLDER = Path(__file__).resolve().parent / "content"
failed = passed = 0


def ok(cond, name):
    global failed, passed
    if cond:
        passed += 1
    else:
        failed += 1
        print("FAIL:", name)


def activity(chapter, ident):
    data = tomllib.loads((FOLDER / f"ch{chapter}.toml").read_text(encoding="utf-8"))
    return next(e for e in data.get("explore", []) if e["id"] == ident)


# Second review, issue 7: the shear's follow-up assumes k != 0 (for k = 0 the
# shear is the identity, which keeps every length).
shear = activity(3, "pe3-shear-area")["followup"]
ok(r"k \neq 0" in shear["question"], "shear follow-up: the question assumes k is not 0")
ok("identity" in shear["question"], "shear follow-up: and says why")

# Second review, issue 8: a reflection through the origin (central) is not a
# reflection across a line; in the plane it is the rotation through 180°.
rotation = activity(3, "pe3-rotation")["followup"]
for i in (rotation["answer"], len(rotation["choices"]) - 1):
    text = rotation["feedback"][i]
    ok("central reflection" in text and "across a line" in text and "180" in text,
       f"rotation follow-up, feedback {i}: central reflection, reflection across a line, 180 degrees")

# Every activity and follow-up has one feedback per choice and a valid answer.
for path in sorted(FOLDER.glob("ch*.toml")):
    data = tomllib.loads(path.read_text(encoding="utf-8"))
    for e in data.get("explore", []):
        for q in (e, e["followup"]):
            ok(len(q["choices"]) == len(q["feedback"]) and 0 <= q["answer"] < len(q["choices"]), f"{path.name} {e['id']}: choices, feedback, answer")

print(f"content: {passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
