"""The pieces of the poster. Each function returns a few lines of SVG."""

import ast
import math
import re
from datetime import date
from html import escape

from canopy.poster.leaves import SYMBOLS, count, label
from canopy.poster.style import AMBER, BG, GREEN, INK, MUTED, PAD, W

# These get a small ring and a word where they sit on the tree.
JOINTS = {
    ast.arguments: "args",
    ast.Return: "return",
    ast.For: "for",
    ast.While: "while",
    ast.If: "if",
}


def title(name, summary):
    """The function's name, with the first line of its docstring under it.
    *Words in stars* are set in italics."""
    caption = re.sub(r"\*([^*\s][^*]*?)\*", r'<tspan font-style="italic">\1</tspan>', escape(summary))
    return [
        f'<text class="title" x="{PAD}" y="170">{escape(name)}</text>',
        f'<text class="doc" x="{PAD}" y="218">{caption}</text>',
    ]


def branches(tree, at):
    """An S-curve from each node to each of its children. A branch gets thicker
    with the square root of the leaves above it, like branches on a real tree."""
    parts = []
    for node in at:
        for child in ast.iter_child_nodes(node):
            if child in at:
                w = round(2 * math.sqrt(count(child)), 1)
                x1, y1 = at[node]
                x2, y2 = at[child]
                mid = (y1 + y2) / 2
                # The trunk is cut flat where it meets the ground.
                cap = "butt" if node is tree else "round"
                parts.append(f'<path d="M {x1} {y1} C {x1} {mid}, {x2} {mid}, {x2} {y2}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="{cap}"/>')
    return parts


def joints(at):
    """A small ring and a word on each args, return, for, while and if."""
    parts = []
    for node in at:
        if type(node) in JOINTS:
            jx, jy = at[node]
            parts.append(f'<circle cx="{jx}" cy="{jy}" r="4" fill="{BG}" stroke="{INK}" stroke-width="1.5"/>')
            parts.append(f'<text class="joint" x="{jx + 12}" y="{jy}">{JOINTS[type(node)]}</text>')
    return parts


def words(leaves, at, itself):
    """Each leaf's word, standing upright along the top.
    Calls to itself are amber, operators grey, values white and names green."""
    parts = []
    for leaf in leaves:
        if leaf in itself:
            colour = AMBER
        elif type(leaf) in SYMBOLS:
            colour = MUTED
        elif isinstance(leaf, ast.Constant):
            colour = INK
        else:
            colour = GREEN
        lx, ly = at[leaf]
        ly -= 16
        parts.append(f'<text class="leaf" x="{lx}" y="{ly}" fill="{colour}" transform="rotate(-90 {lx} {ly})">{escape(label(leaf))}</text>')
    return parts


def ground(y, number, itself):
    """The ground line, with the problem number and today's date under it."""
    where = f"LeetCode {number} · {date.today()}"
    parts = [
        f'<line x1="{PAD}" y1="{y}" x2="{W - PAD}" y2="{y}" stroke="{MUTED}" stroke-width="1"/>',
        f'<text class="ground" x="{PAD}" y="{y + 50}">{escape(where)}</text>',
    ]
    if itself:
        parts.append(f'<text class="ground" x="{W - PAD}" y="{y + 50}" text-anchor="end" fill="{AMBER}">calls itself</text>')
    return parts
