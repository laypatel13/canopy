"""The canopy command. Copy your solution, then run one of these:

    canopy 104 "root = [3,9,20,null,null,15,7]"    the run you can play
    canopy 104 -p                                   a poster of the code

Both make a folder called leetcode-104 where you run them, save your code
in it as 104.py, and open what they drew. If what you copied isn't that solution,
canopy uses the 104.py already in the folder, so a re-run never loses it.
"""

import ast
import sys
import webbrowser
from pathlib import Path

from canopy import page, poster, trace
from canopy.clipboard import paste
from canopy.inputs import prepare

USAGE = """usage:
  canopy 104 "root = [3,9,20,null,null,15,7]"    the run you can play
  canopy 104 -p                                   a poster of the code"""


def calls(func, name):
    """Does func call name? self.name(...) and name(...) both count."""
    for node in ast.walk(func):
        if isinstance(node, ast.Call):
            target = node.func
            if isinstance(target, ast.Attribute) and target.attr == name:
                return True
            if isinstance(target, ast.Name) and target.id == name:
                return True
    return False


def find_function(code):
    """The function LeetCode calls: the one no other function calls.
    A helper like isMirror is called by isSymmetric, so it's skipped."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return None
    funcs = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)]
    for func in funcs:
        others = [other for other in funcs if other is not func]
        if not any(calls(other, func.name) for other in others):
            return func
    return funcs[0] if funcs else None


def read_code(saved):
    """What you copied, unless it isn't the solution saved in the folder.
    Copying 112's code never overwrites 104's: their functions have other names."""
    copied = paste()
    new = find_function(copied)
    old = find_function(saved.read_text(encoding="utf-8")) if saved.exists() else None

    if new and (old is None or new.name == old.name):
        saved.write_text(copied, encoding="utf-8")
    elif old:
        print(f"What you copied isn't {old.name}, so canopy used the saved {saved}.")
    else:
        sys.exit("Copy your solution first: there's no Python function on the clipboard.")
    return saved.read_text(encoding="utf-8")


def main():
    args = sys.argv[1:]
    wants_poster = "-p" in args
    if wants_poster:
        args.remove("-p")
    if len(args) != (1 if wants_poster else 2):
        sys.exit(USAGE)

    # Tab can turn 102 into 102.py. Both mean the same problem.
    name = args[0].removesuffix(".py")
    folder = Path(f"leetcode-{name}" if name.isdigit() else name)
    folder.mkdir(exist_ok=True)
    code = read_code(folder / f"{name}.py")
    func = find_function(code)

    doc = ast.get_docstring(func)
    summary = doc.splitlines()[0] if doc else ""

    if wants_poster:
        out = folder / f"{name}.svg"
        out.write_text(poster.draw(func, name, summary), encoding="utf-8")
    else:
        given = args[1]
        inputs = prepare(func, given)
        steps, calls, answer = trace.run(code, func, inputs)
        run = {
            "name": func.name,
            "number": name,
            "given": given,
            "summary": summary,
            "code": code,
            "steps": steps,
            "calls": calls,
            "answer": answer,
        }
        out = folder / f"{name}.html"
        out.write_text(page.build(run), encoding="utf-8")

    print(f"Drew {out}")
    webbrowser.open(out.resolve().as_uri())


if __name__ == "__main__":
    main()
