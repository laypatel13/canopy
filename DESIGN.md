# How canopy looks

One look for the poster and the player. If something needs to change, change
it here first, on purpose, and then in the two files that use it:
`canopy/player/style.css` and `canopy/poster/style.py`.

## Colours

Each colour has one job.

| Name     | Colour    | Job                                              |
|----------|-----------|--------------------------------------------------|
| board    | `#241e25` | the page behind the cards (player only)          |
| cream    | `#fdf9ec` | the cards, and the poster's paper                |
| line     | `#e8e1d0` | borders and quiet lines                          |
| plum     | `#2b2130` | all text, branches and outlines                  |
| muted    | `#6f6473` | quiet text: labels, line numbers, operators      |
| peach    | `#fb9d6b` | running now, calls itself, the Play button, and what just left your stack or queue |
| sky      | `#b0dafc` | waiting: on the call stack, or in your own stack or queue |
| mint     | `#b0efbc` | returned, or just changed                        |
| lavender | `#cfa2f6` | your input                                       |
| butter   | `#fce997` | the line of code running now                     |

**The one rule:** text is plum or muted, on cream or on a pastel. Pastels are
only ever fills: circles, pills, highlights, buttons and dots. Pastel text is too
faint to read, so it's never used.

## Type

Outfit for the title, the summary and the buttons. Geist Mono for the code
and everything else.

| Size | Player                  | Poster (print size) |
|------|-------------------------|---------------------|
| 1    | 44 title                | 76 title            |
| 2    | 20 summary              | 26 summary          |
| 3    | 14 code, text, buttons  | 18 leaf words       |
| 4    | 12 labels               | 14 labels           |

## Shape and space

- Cards have 16px round corners. Buttons, chips and dots are fully round.
- Space comes in four steps: 8, 12, 16 and 24. The gap between cards is 12.

## Poster

- Branches are plum wood. Every leaf's twig is the same width, and a branch is
  as wide as all the twigs it holds up, so the trunk is every word together.
- A word that means something sits on a pill in the player's colours: lavender
  for an input, mint for what's returned, peach for a call to itself. The
  `args` and `return` rings take the same fills.
- Sky and butter stay off the poster. They're about time, waiting and running
  now, and a poster is one still moment.

## Player

- The call tree is the same plum wood as the poster: a leaf call's twig is one
  width, a branch is as wide as the twigs it holds up, and the trunk flares at
  the ground. The trunk is never wider than a call's circle.
- Code that never calls itself has one call, so there's no call tree to show.
  The ground line moves to the top and the inputs hang from it.
- A tree input has no name written over it, since a lone word under the
  ground reads like a label for the roots. The locals holding its nodes are
  written beside them. Lists, stacks and queues keep their names.
- In code with your own stack or queue, a tree node is sky while it waits in
  one and peach once a local takes it out.
- What your Solution keeps on self, like self.best, gets its own band named
  self, under the inputs: each value in a cream pill with its name beside it.
  A value that just changed is mint, like a local that just changed, and the
  sentence under the buttons says it (self.best = 3).

## Motion

- 150ms: hovers, colour changes, things appearing.
- 450ms: things that move, like tree nodes sliding and pointers stepping.
- 650ms: a returned value flying home along its branch.

Nothing moves unless the code did something. With reduced motion turned on,
nothing moves at all.
