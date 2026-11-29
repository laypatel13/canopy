"""How the poster looks: its size, colours and fonts."""

# The poster is A-series paper: 1200 wide and 1200 × √2 tall.
W = 1200
H = round(W * 2 ** 0.5)
PAD = 100        # space at the left and right
BOTTOM = 170     # space under the ground line
LEAF_SIZE = 18   # font size of the leaf words

BG = "#0e0e0d"
INK = "#ece7de"
MUTED = "#8f8a80"
GREEN = "#4fd08b"
AMBER = "#f2a65a"

FONTS = "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz@0,6..72;1,6..72&amp;family=Geist+Mono&amp;display=swap"

STYLE = f"""<style>
@import url('{FONTS}');
.title {{ font: 76px Newsreader, Georgia, serif; fill: {INK}; }}
.doc {{ font: 26px Newsreader, Georgia, serif; fill: {MUTED}; }}
.leaf {{ font: {LEAF_SIZE}px 'Geist Mono', ui-monospace, monospace; dominant-baseline: central; }}
.ground {{ font: 15px 'Geist Mono', ui-monospace, monospace; fill: {MUTED}; letter-spacing: 0.04em; }}
.joint {{ font: 14px 'Geist Mono', ui-monospace, monospace; fill: {MUTED}; dominant-baseline: central; paint-order: stroke; stroke: {BG}; stroke-width: 6px; stroke-linejoin: round; }}
</style>"""
