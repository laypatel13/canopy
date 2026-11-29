"""Put the player and one run together into a single HTML page.

The player is written as small files in canopy/player/. The page you get has
all of them inside it, so it opens with a double-click and can be sent to anyone.
"""

import json
import re
from pathlib import Path

from canopy.layout import layout

PLAYER = Path(__file__).parent / "player"


def place_calls(calls):
    """Give every call an x and a depth, so the page can draw the call tree."""
    children = []
    for call in calls:
        children.append([])
    for i, call in enumerate(calls):
        if call["parent"] is not None:
            children[call["parent"]].append(i)

    leaves = []
    for i in range(len(calls)):
        if not children[i]:
            leaves.append(i)

    x, depth = layout(0, lambda i: children[i], leaves)
    for i, call in enumerate(calls):
        call["x"] = x[i]
        call["depth"] = depth[i]


def read(name):
    return (PLAYER / name).read_text(encoding="utf-8")


def build(run):
    """The finished page for one run."""
    place_calls(run["calls"])
    page = read("index.html")

    # Swap each local stylesheet and script (views/ too) for the file's own text.
    page = re.sub(r'<link rel="stylesheet" href="([\w./-]+)">',
                  lambda m: "<style>\n" + read(m[1]) + "</style>", page)
    page = re.sub(r'<script src="([\w./-]+)"></script>',
                  lambda m: "<script>\n" + read(m[1]) + "</script>", page)

    # Put the run in last. "</" is written as "<\/" so a "</script>"
    # inside the solution can't end the page's script early.
    data = json.dumps(run).replace("</", "<\\/")
    return page.replace("/*RUN*/", data, 1)
