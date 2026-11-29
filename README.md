# canopy

canopy draws a Python function as a tree, the way Python itself reads it. Give it an input too, and it plays the solution back as a tree that grows while the code runs.

<p align="center">
  <img src="posters/max-depth.png" width="480" alt="The syntax tree of a maxDepth solution for LeetCode 104, drawn upright in plum ink on cream paper. Sixteen words stand along the top as leaves, with a lavender dot on the input root and peach dots on the two calls to itself, and their branches curve down into one trunk on a ground line.">
</p>

Before Python runs a function, it parses the source into a syntax tree. canopy asks for that tree with the standard library's `ast` module and stands it upright. Names and values sit along the top as leaves, and the branches join into one trunk at the ground.

## Run it

```bash
git clone https://github.com/laypatel13/canopy
cd canopy
pip install -e .
```

Then give it a solution and an input, written the way LeetCode shows it:

```bash
canopy 104.py "root = [3,9,20,null,null,15,7]"
```

That writes two files next to `104.py`:

- `104.svg`, the poster of the code
- `104.html`, the player: press Play and watch the run grow as a call tree, with the input drawn under the ground

Leave out the input to get only the poster. canopy uses only the standard library. The pages load Outfit and Geist Mono from Google Fonts.

## How a poster is drawn

Every name, value, parameter, attribute (such as `root.left`) and operator becomes a leaf, placed left to right in the order it appears in the source. The words are plum on cream paper. A lavender dot marks an input, and a peach dot marks a call to the function itself.

A parent sits over the middle of all the leaves it holds up, so the trunk always stands at the centre. Each level of the tree is one step down, and the leaves are lifted onto one line at the top. Each `args`, `if`, `for`, `while` and `return` gets a small ring where it sits on the tree.

Branch width follows Leonardo da Vinci's rule for trees: where a branch splits, the cross-sections of the parts add up to the branch's own, so width grows with the square root of the leaves above it.

The title is the function's name and the caption is the first line of its docstring. Under the ground line are the problem number and the date. Each poster is 1200 by 1697 pixels, the shape of A-series paper.

## How the player works

canopy runs the solution once with `sys.settrace` and records every call, every line and every value. The page plays that record back:

- Each call is a circle in a tree that grows up from the ground. Peach is running now, sky is waiting and mint has returned. A returned value flies back down its branch to the call that asked for it.
- The line running now is lit up in the code, and the call stack is listed under it.
- The input hangs under the ground. A binary tree is drawn as nodes and branches, and a list as boxes with pointers such as `low` and `high`.

The page is one file with everything inside it, so it opens with a double-click.

## Inside

```
canopy/
  __main__.py   the canopy command
  inputs.py     turns LeetCode's example input into Python values
  trace.py      runs the solution and records every step
  layout.py     places the nodes of a tree, for the poster and the player
  page.py       puts the player and one run into a single HTML file
  poster/       draws the poster: its style, its leaves and its pieces
  player/       the player page, as small scripts with one job each
    views/      one file per kind of input: tree.js and list.js
steps/          the first learning steps, kept as they were written
DESIGN.md       how canopy looks: its colours, fonts, sizes and speeds
```

## What it does not do yet

The player draws two kinds of input: binary trees and lists. Linked lists, grids, strings, dicts and sets aren't drawn yet. Each will get a view when I start solving that kind of problem.

## How it was built

I wrote canopy to learn how Python reads code, one small step at a time. The early steps are kept in `steps/`: `peek.py` prints the tree of one line, `leaves.py` walks it, `measure.py` finds each node's depth, `count.py` counts leaves and `layout.py` places them.

Along the way I learned a little about stacks, queues, breadth-first search and depth-first search. 😆
