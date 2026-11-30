"""The pieces of the poster. Each function returns a few lines of SVG."""

import ast
import math
import re
from datetime import date
from html import escape

from canopy.poster.leaves import SYMBOLS, count, label
from canopy.poster.style import BG, INK, LABEL_SIZE, LAVENDER, LEAF_SIZE, MINT, MUTED, PAD, PEACH, W

CAPTION_GAP = 36  # from one caption line to the next
WORD_GAP = 14     # from the tip of a twig to its word

# These get a small ring and a word where they sit on the tree.
JOINTS = {
    ast.arguments: "args",
    ast.Return: "return",
    ast.For: "for",
    ast.While: "while",
    ast.If: "if",
}

# The rings that mean something get the player's colour; the rest stay cream.
RING_FILLS = {
    ast.arguments: LAVENDER,
    ast.Return: MINT,
}


def title(name, caption):
    """The function's name, with its caption under it, one text per line.
    *Words in stars* are set in italics."""
    parts = [f'<text class="title" x="{PAD}" y="170">{escape(name)}</text>']
    for i, line in enumerate(caption):
        line = re.sub(r"\*([^*\s][^*]*?)\*", r'<tspan font-style="italic">\1</tspan>', escape(line))
        parts.append(f'<text class="doc" x="{PAD}" y="{218 + i * CAPTION_GAP}">{line}</text>')
    return parts


def branches(tree, at, twig):
    """Every branch, from the trunk up to each leaf. Every leaf's twig is the
    same width, and a branch is as wide as all the twigs it holds up. At a
    fork the children leave side by side and share out the parent's width,
    so the wood flows from the trunk to the leaves without a step."""
    func = next(child for child in ast.iter_child_nodes(tree) if child in at)
    parts = [trunk(at[tree], at[func], count(func) * twig)]
    fork(func, at, twig, parts)
    return parts


def trunk(ground, top, width):
    """The trunk: straight up from the ground, flaring out at the foot so it
    stands planted, like a real tree's roots spreading into the soil."""
    x, ground_y = ground
    top_y = top[1]
    half, foot = width / 2, width * 0.8
    flare_y = ground_y - min(70, (ground_y - top_y) / 2)
    return (f'<path d="M {x - half:.1f} {top_y} L {x - half:.1f} {flare_y:.1f} '
            f'Q {x - half:.1f} {ground_y} {x - foot:.1f} {ground_y} '
            f'L {x + foot:.1f} {ground_y} Q {x + half:.1f} {ground_y} {x + half:.1f} {flare_y:.1f} '
            f'L {x + half:.1f} {top_y} Z" fill="{INK}"/>')


def fork(node, at, twig, parts):
    """The branches out of one node, left to right, then theirs."""
    x, y = at[node]
    children = [child for child in ast.iter_child_nodes(node) if child in at]
    children.sort(key=lambda child: at[child][0])
    left = x - count(node) * twig / 2
    for child in children:
        width = count(child) * twig
        parts.append(ribbon((left + width / 2, y), at[child], width))
        left += width
        fork(child, at, twig, parts)


def ribbon(start, end, width, steps=32):
    """One branch as a filled shape: an S-curve from start to end, the same
    width all the way. It walks along the curve and steps out to each side."""
    (x1, y1), (x2, y2) = start, end
    left, right = [], []
    for i in range(steps + 1):
        t = i / steps
        # Up the curve: straight up at both ends, leaning across in the middle.
        x = x1 + (x2 - x1) * (3 * t * t - 2 * t * t * t)
        y = y1 + (y2 - y1) * t
        # Which way the curve heads here, turned sideways and made half the width long.
        dx, dy = (x2 - x1) * 6 * t * (1 - t), y2 - y1
        size = math.hypot(dx, dy) or 1
        side_x, side_y = -dy / size * width / 2, dx / size * width / 2
        left.append(f"{x + side_x:.1f} {y + side_y:.1f}")
        right.append(f"{x - side_x:.1f} {y - side_y:.1f}")
    points = " L ".join(left + right[::-1])
    return f'<path d="M {points} Z" fill="{INK}" stroke="{INK}" stroke-width="1"/>'


def joints(at, twig):
    """A small ring and a word on each args, return, for, while and if.
    The word sits just right of the branch, out on the paper."""
    parts = []
    for node in at:
        if type(node) in JOINTS:
            jx, jy = at[node]
            fill = RING_FILLS.get(type(node), BG)
            parts.append(f'<circle cx="{jx}" cy="{jy}" r="6" fill="{fill}" stroke="{INK}" stroke-width="1.5"/>')
            word_x = jx + count(node) * twig / 2 + 10
            parts.append(f'<text class="joint" x="{word_x:.1f}" y="{jy}">{JOINTS[type(node)]}</text>')
    return parts


def words(leaves, at, itself, returned, gap):
    """Each leaf's word, standing upright along the top. Operators are muted
    and every other word is plum. A word that means something sits on a
    pastel pill at the tip of its twig: peach for a call to itself, lavender
    for an input, and mint for what the function returns. When the words
    stand close together, the pills get thinner so they never touch."""
    wide = min(LEAF_SIZE + 8, gap - 4)
    parts = []
    for leaf in leaves:
        lx, ly = at[leaf]
        word = label(leaf)
        fill = pill_colour(leaf, itself, returned)
        if fill:
            parts.append(pill(lx, ly, word, fill, wide))
        colour = MUTED if type(leaf) in SYMBOLS else INK
        ly -= WORD_GAP
        parts.append(f'<text class="leaf" x="{lx}" y="{ly}" fill="{colour}" transform="rotate(-90 {lx} {ly})">{escape(word)}</text>')
    return parts


def pill_colour(leaf, itself, returned):
    """The pastel a leaf's word sits on, or None for a plain word."""
    if leaf in itself:
        return PEACH
    if isinstance(leaf, ast.arg):
        return LAVENDER
    if leaf in returned and type(leaf) not in SYMBOLS:
        return MINT
    return None


def pill(x, y, word, colour, wide):
    """A pastel pill standing on the tip of a twig, long enough for its word.
    A Geist Mono letter is 0.6 of the font size wide."""
    tall = WORD_GAP + len(word) * LEAF_SIZE * 0.6 + 12
    return (f'<rect x="{x - wide / 2:.1f}" y="{y - tall:.1f}" width="{wide}" height="{tall:.1f}" '
            f'rx="{wide / 2}" fill="{colour}" stroke="{INK}" stroke-width="1.5"/>')


def dot(x, y, colour):
    """A small pastel dot with a plum ring."""
    return f'<circle cx="{x}" cy="{y}" r="6" fill="{colour}" stroke="{INK}" stroke-width="1.5"/>'


def ground(y, number, leaves, itself, returned):
    """The ground line, with where the code is from and today's date under it,
    and on the right a key for the colours on the leaves. A number is a LeetCode
    problem; any other name, like shlex.quote, is written as it is."""
    source = f"LeetCode {number}" if number.isdigit() else number
    where = f"{source} · {date.today()}"
    parts = [
        f'<line x1="{PAD}" y1="{y}" x2="{W - PAD}" y2="{y}" stroke="{INK}" stroke-width="1.5"/>',
        f'<text class="ground" x="{PAD}" y="{y + 50}">{escape(where)}</text>',
    ]
    key = []
    if any(isinstance(leaf, ast.arg) for leaf in leaves):
        key.append((LAVENDER, "input"))
    if returned:
        key.append((MINT, "returns"))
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
