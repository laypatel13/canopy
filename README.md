<p align="center">
  <img src="media/logo.png" width="140" alt="canopy logo: the letters of canopy sitting on the tips of a tree">
</p>

# canopy

I play my LeetCode solutions back as a growing tree, one call at a time. 😆

It all started with curiosity - what would a Python function look like if I parsed it and saw every piece on its own? So I broke popular Python functions into pieces. Then it hit me. If I can parse code and draw it, why not my own LeetCode solutions? That became posters, and now it's an animation you can play.

<p align="center">
  <img src="media/max-depth.gif" width="720" alt="My maxDepth solution for LeetCode 104 playing back. Calls grow up from the ground as circles, the running line is lit in the code, the call stack updates, and the input tree hangs under the ground.">
</p>

## Try it

```bash
git clone https://github.com/laypatel13/canopy
```
```bash
cd canopy
```
```bash
pip install -e .
```

Then copy a LeetCode solution and run:

```bash
canopy 104 "root = [3,9,20,null,null,15,7]"
```

It makes a `leetcode-104` folder with your code in it, opens the run, and you press Play.

Want a [poster](posters/max-depth.png) of the code instead? Add `-p` in place of the input:

```bash
canopy 104 -p
```

## Reading it

- Each call is a circle. Peach is running now, sky is waiting, mint has returned.
- When a call returns, its value flies back down to the call that asked for it.
- The line running now is lit up in the code, with the call stack under it.
- The input hangs under the ground in lavender.

## Why

I wanted to learn data structures and algorithms (DSA) 😭 but it felt hard and I had no motivation. So I'm building something that helps me learn it in a better way.

Recursion clicked for me when I watched each call's values step by step. So now every solution I write gets played back. Weird how I started straight with recursion and trees. I knew the basic ideas but had never done the questions.

Maybe it works as a log too. I see a lot of people logging their solutions on GitHub (LeetCode already has its own heatmap, duhhh, but who am I to judge). Maybe this makes that log better for them.

I'll keep improving it along the way. Let's see if it gets me doing DSA regularly, at least.

## Not yet

It draws binary trees, lists, strings (as letters), stacks as piles, queues as lines, and what self keeps. Linked lists, grids and dicts come when I get to those problems.

## Inside

Small files, one job each. `canopy/player/` is the player, `canopy/poster/` draws the poster, and [DESIGN.md](DESIGN.md) is the look. My first learning steps are still in `steps/`.