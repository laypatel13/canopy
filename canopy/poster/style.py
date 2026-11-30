"""How the poster looks: its size, colours and fonts. The colours and fonts
come from DESIGN.md: plum ink on cream paper, and a pastel pill behind a word
that means something, in the same colours as the player."""

# The poster is A-series paper: 1200 wide and 1200 × √2 tall.
W = 1200
H = round(W * 2 ** 0.5)
PAD = 100        # space at the left and right
BOTTOM = 170     # space under the ground line
LEAF_SIZE = 18   # font size of the leaf words
LABEL_SIZE = 14  # font size of the ground text and the joint words

BG = "#fdf9ec"        # cream paper
INK = "#2b2130"       # plum: the words, branches and rings
MUTED = "#6f6473"     # quiet words: operators, joints, the ground text
PEACH = "#fb9d6b"     # a call to itself
MINT = "#b0efbc"      # what the function returns
LAVENDER = "#cfa2f6"  # an input

FONTS = "https://fonts.googleapis.com/css2?family=Outfit:wght@500;800&amp;family=Geist+Mono&amp;display=swap"

STYLE = f"""<style>
@import url('{FONTS}');
.title {{ font: 800 76px Outfit, system-ui, sans-serif; fill: {INK}; letter-spacing: -0.02em; }}
.doc {{ font: 500 26px Outfit, system-ui, sans-serif; fill: {MUTED}; }}
.leaf {{ font: {LEAF_SIZE}px 'Geist Mono', ui-monospace, monospace; dominant-baseline: central; }}
.ground {{ font: {LABEL_SIZE}px 'Geist Mono', ui-monospace, monospace; fill: {MUTED}; letter-spacing: 0.04em; }}
.joint {{ font: {LABEL_SIZE}px 'Geist Mono', ui-monospace, monospace; fill: {MUTED}; dominant-baseline: central; paint-order: stroke; stroke: {BG}; stroke-width: 6px; stroke-linejoin: round; }}
</style>"""
