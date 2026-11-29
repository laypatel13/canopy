"""Draw a function as an upright tree poster, the way Python reads it.

Every name and value is a leaf along the top. The branches join into one
trunk at the ground, and each branch is as thick as the leaves it holds up.

    style.py    the size, colours and fonts
    leaves.py   reads the function: its leaves and the word on each
    pieces.py   draws each piece: title, branches, joints, words, ground
"""

import ast

from canopy.layout import layout
from canopy.poster.leaves import calls_to_itself, find_leaves, label, split_shared, trim
from canopy.poster.pieces import branches, ground, joints, title, words
from canopy.poster.style import BG, BOTTOM, H, LEAF_SIZE, PAD, STYLE, W


def draw(func, number, summary):
    """Draw the function as a poster. Returns the SVG as text."""
    func = trim(func)
    tree = ast.Module(body=[func], type_ignores=[])
    split_shared(tree)
    itself = calls_to_itself(func)

    leaves = find_leaves(tree)
    x, depth = layout(tree, ast.iter_child_nodes, leaves)

    # Lift every leaf onto one line at the top.
    top = max(depth[leaf] for leaf in leaves)
    for leaf in leaves:
        depth[leaf] = top

    # Turn x and depth into pixels, leaving room above the leaves for the longest word.
    longest = max(len(label(leaf)) for leaf in leaves) * LEAF_SIZE * 0.6
    leaf_y = 300 + longest
    ground_y = H - BOTTOM
    gap_x = (W - PAD * 2) / max(len(leaves) - 1, 1)
    gap_y = (ground_y - leaf_y) / top
    at = {}
    for node in x:
        at[node] = (PAD + x[node] * gap_x, leaf_y + (top - depth[node]) * gap_y)

    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">']
    parts.append(STYLE)
    parts.append(f'<rect width="{W}" height="{H}" fill="{BG}"/>')
    parts += title(func.name, summary)
    parts += branches(tree, at)
    parts += joints(at)
    parts += words(leaves, at, itself)
    parts += ground(ground_y, number, leaves, itself)
    parts.append("</svg>")
    return "\n".join(parts)
