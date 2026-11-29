# canopy

I play my LeetCode solutions back as a growing tree, one call at a time.

<p align="center">
  <img src="media/max-depth.gif" width="720" alt="My maxDepth solution for LeetCode 104 playing back. Calls grow up from the ground as circles, the running line is lit in the code, the call stack updates, and the input tree hangs under the ground.">
</p>

## Try it

```bash
git clone https://github.com/laypatel13/canopy
cd canopy
pip install -e .
canopy 104.py "root = [3,9,20,null,null,15,7]"
```

Open `104.html` and press Play. You also get `104.svg`, a [poster](posters/max-depth.png) of the code. Leave out the input and you only get the poster.

## Reading it

- Each call is a circle. Peach is running now, sky is waiting, mint has returned.
- When a call returns, its value flies back down to the call that asked for it.
- The line running now is lit up in the code, with the call stack under it.
- The input hangs under the ground in lavender.

## Why

Recursion clicked for me when I watched each call's values step by step. So now every solution I write gets played back.

## Not yet

It draws binary trees and lists under the ground. Linked lists, grids, strings and dicts come when I get to those problems.

## Inside

Small files, one job each. `canopy/player/` is the player, `canopy/poster/` draws the poster, and [DESIGN.md](DESIGN.md) is the look. My first learning steps are still in `steps/`.

Along the way I learned a little about stacks, queues, breadth-first search and depth-first search. 😆
