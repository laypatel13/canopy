"""Run a solution and record every step: each call, each line and each return."""

import sys
from typing import List, Optional

from canopy.inputs import TreeNode


def show(value):
    """How a value is written on the page."""
    if isinstance(value, TreeNode):
        return f"node {value.val}"
    return repr(value)


def snap(node):
    """Copy a tree as nested dicts, so the page can redraw it at this step."""
    if node is None:
        return None
    return {"key": node.key, "val": show(node.val), "left": snap(node.left), "right": snap(node.right)}


def picture(inputs):
    """A copy of every input the page can draw: trees and lists."""
    out = {}
    for name, value in inputs.items():
        if isinstance(value, TreeNode):
            out[name] = snap(value)
        elif isinstance(value, list):
            out[name] = [show(v) for v in value]
    return out


def run(code, func, inputs):
    """Run the solution on the inputs and record what happens.

    Returns three things:
      steps:  one per event, with its line, the locals and a picture of the inputs
      calls:  one per call, with the call that made it and what it returned
      answer: what the solution returned, written as text
    """
    space = {"TreeNode": TreeNode, "Optional": Optional, "List": List}
    exec(compile(code, "<solution>", "exec"), space)
    solve = getattr(space["Solution"](), func.name)

    steps = []
    calls = []
    stack = []  # the calls running right now, newest last

    def tracer(frame, event, arg):
        # Follow only the solution's own functions, not Python's or list comprehensions.
        if frame.f_code.co_filename != "<solution>":
            return None
        if frame.f_code.co_name.startswith("<"):
            return None

        if event == "call":
            if stack:
                parent = stack[-1]
            else:
                parent = None
            calls.append({"parent": parent, "returned": None})
            stack.append(len(calls) - 1)

        me = stack[-1]
        if event == "return":
            calls[me]["returned"] = show(arg)

        seen = {}
        focus = {}  # which tree node each local is holding
        for name, value in frame.f_locals.items():
            if name != "self":
                seen[name] = show(value)
            if isinstance(value, TreeNode):
                focus[name] = value.key

        steps.append({
            "event": event,
            "line": frame.f_lineno,
            "call": me,
            "locals": seen,
            "picture": picture(inputs),
            "focus": focus,
        })

        if event == "return":
            stack.pop()
        return tracer

    sys.settrace(tracer)
    answer = solve(**inputs)
    sys.settrace(None)
    return steps, calls, show(answer)
