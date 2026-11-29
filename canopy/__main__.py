"""The canopy command.

    canopy 104.py "root = [3,9,20,null,null,15,7]"

writes 104.svg, the poster, and 104.html, the run you can play.
Leave out the input to draw only the poster.
"""

import ast
import sys
from pathlib import Path

from canopy import page, poster, trace
from canopy.inputs import prepare

USAGE = 'usage: canopy 104.py "root = [3,9,20,null,null,15,7]"'


def find_function(tree):
    """The first function in the file: the one LeetCode asks you to write."""
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef):
            return node


def main():
    if len(sys.argv) not in (2, 3):
        sys.exit(USAGE)

    path = Path(sys.argv[1])
    number = path.stem
    code = path.read_text(encoding="utf-8")
    func = find_function(ast.parse(code))

    doc = ast.get_docstring(func)
    summary = doc.splitlines()[0] if doc else ""

    svg = poster.draw(func, number, summary)
    path.with_suffix(".svg").write_text(svg, encoding="utf-8")

    if len(sys.argv) == 3:
        given = sys.argv[2]
        inputs = prepare(func, given)
        steps, calls, answer = trace.run(code, func, inputs)
        run = {
            "name": func.name,
            "number": number,
            "given": given,
            "summary": summary,
            "code": code,
            "steps": steps,
            "calls": calls,
            "answer": answer,
        }
        path.with_suffix(".html").write_text(page.build(run), encoding="utf-8")


if __name__ == "__main__":
    main()
