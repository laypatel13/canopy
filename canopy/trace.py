"""Run a solution and record every step: each call, each line and each return."""

import sys
from typing import List, Optional
from collections import deque
import ast

from canopy.inputs import TreeNode


def show(value):
    """How a value is written on the page."""
    if isinstance(value, TreeNode):
        return f"node {value.val}"
    if isinstance(value, deque):
        return "deque([" + ", ".join(show(v) for v in value) + "])"
    if isinstance(value, list):
        return "[" + ", ".join(show(v) for v in value) + "]"
    return repr(value)

def label(value):
    """How one item in a pile or line is written: letters as they are, a tree node as its value, the rest like show()."""
    if isinstance(value, str):
        return value
    if isinstance(value, TreeNode):
        return show(value.val)
    return show(value)

def kinds(func):
    """Which locals are piles and which are lines, from how the code takes things out.
    x.pop() takes from the end, so x is a pile.
    x.popleft() or x.pop(0) takes from the front, so x is a line."""
    found = {}
    for node in ast.walk(func):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and isinstance(node.func.value, ast.Name):
            name = node.func.value.id
            call = ast.unparse(node)
            if call in (f"{name}.popleft()", f"{name}.pop(0)"):
                found[name] = "line"
            elif call == f"{name}.pop()":
                found[name] = "pile"
    return found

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
        elif isinstance(value, str):
            out[name] = list(value)
    return out


def run(code, func, inputs):
    """Run the solution on the inputs and record what happens.

    Returns three things:
      steps:  one per event, with its line, the locals, what self keeps and a picture of the inputs
      calls:  one per call, with the call that made it and what it returned
      answer: what the solution returned, written as text
    """
    space = {"TreeNode": TreeNode, "Optional": Optional, "List": List}
    exec(compile(code, "<solution>", "exec"), space)
    solution = space["Solution"]()
    solve = getattr(solution, func.name)

    steps = []
    calls = []
    stack = []  # the calls running right now, newest last
    kind_of = kinds(func)  # which locals are piles and lines, like {"q": "line"}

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

        containers = {}  # what each pile and line holds right now
        for name, kind in kind_of.items():
            if name in frame.f_locals:
                held = frame.f_locals[name]
                items = [label(v) for v in held]
                keys = [v.key for v in held if isinstance(v, TreeNode)]
                containers[name] = {"kind": kind, "items": items, "keys": keys}

        # What the Solution keeps on self, like self.best. Every call sees the same one.
        kept = {name: show(value) for name, value in vars(solution).items()}

        steps.append({
            "event": event,
            "line": frame.f_lineno,
            "call": me,
            "locals": seen,
            "self": kept,
            "picture": picture(inputs),
            "focus": focus,
            "containers": containers,
        })

        if event == "return":
            stack.pop()
        return tracer

    sys.settrace(tracer)
    answer = solve(**inputs)
    sys.settrace(None)
    return steps, calls, show(answer)
