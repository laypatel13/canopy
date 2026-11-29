"""The pieces of the poster. Each function returns a few lines of SVG."""

import ast
import math
import re
from datetime import date
from html import escape

from canopy.poster.leaves import SYMBOLS, count, label
from canopy.poster.style import BG, INK, LABEL_SIZE, LAVENDER, MUTED, PAD, PEACH, W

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


def width(node):
    """How thick the branch up to a node is. It grows with the square root of
    the leaves above it, like branches on a real tree."""
    return round(2 * math.sqrt(count(node)), 1)


def branches(tree, at):
    """The trunk, then an S-curve from each node to each of its children."""
    parts = []
    for node in at:
        for child in ast.iter_child_nodes(node):
            if child not in at:
                continue
            if node is tree:
                parts.append(trunk(at[node], at[child], width(child), widest(child, at)))
                continue
            x1, y1 = at[node]
            x2, y2 = at[child]
            mid = (y1 + y2) / 2
            parts.append(f'<path d="M {x1} {y1} C {x1} {mid}, {x2} {mid}, {x2} {y2}" fill="none" stroke="{INK}" stroke-width="{width(child)}" stroke-linecap="round"/>')
    return parts


def widest(node, at):
    """The width of the thickest branch growing out of a node."""
    sizes = [width(child) for child in ast.iter_child_nodes(node) if child in at]
    return max(sizes, default=width(node))


def trunk(ground, top, bottom_width, top_width):
    """The trunk, flat on the ground. It narrows as it rises, so at the top it's
    as wide as the thickest branch it holds, and they join without a step."""
    x1, y1 = ground
    x2, y2 = top
    left_bottom, right_bottom = round(x1 - bottom_width / 2, 1), round(x1 + bottom_width / 2, 1)
    left_top, right_top = round(x2 - top_width / 2, 1), round(x2 + top_width / 2, 1)
    return f'<path d="M {left_bottom} {y1} L {left_top} {y2} L {right_top} {y2} L {right_bottom} {y1} Z" fill="{INK}"/>'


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
    """Each leaf's word, standing upright along the top. Operators are muted
    and every other word is plum. A peach dot sits under a call to itself,
    and a lavender dot under each input."""
    parts = []
    for leaf in leaves:
        lx, ly = at[leaf]
        if leaf in itself:
            parts.append(dot(lx, ly, PEACH))
        elif isinstance(leaf, ast.arg):
            parts.append(dot(lx, ly, LAVENDER))
        colour = MUTED if type(leaf) in SYMBOLS else INK
        ly -= 16
        parts.append(f'<text class="leaf" x="{lx}" y="{ly}" fill="{colour}" transform="rotate(-90 {lx} {ly})">{escape(label(leaf))}</text>')
    return parts


def dot(x, y, colour):
    """A small pastel dot with a plum ring."""
    return f'<circle cx="{x}" cy="{y}" r="6" fill="{colour}" stroke="{INK}" stroke-width="1.5"/>'


def ground(y, number, leaves, itself):
    """The ground line, with the problem number and today's date under it,
    and on the right a key for the dots on the leaves."""
    where = f"LeetCode {number} · {date.today()}"
    parts = [
        f'<line x1="{PAD}" y1="{y}" x2="{W - PAD}" y2="{y}" stroke="{INK}" stroke-width="1.5"/>',
        f'<text class="ground" x="{PAD}" y="{y + 50}">{escape(where)}</text>',
    ]
    key = []
    if any(isinstance(leaf, ast.arg) for leaf in leaves):
        key.append((LAVENDER, "input"))
    if itself:
        key.append((PEACH, "calls itself"))

    # Lay the key out from the right edge: each word, then its dot to its left.
    # A Geist Mono letter is 0.6 of the font size wide, plus 0.04 letter spacing.
    right = W - PAD
    for colour, word in reversed(key):
        parts.append(f'<text class="ground" x="{right}" y="{y + 50}" text-anchor="end">{word}</text>')
        right -= len(word) * LABEL_SIZE * 0.64
        parts.append(dot(right - 14, y + 45, colour))
        right -= 48
    return parts
