// The call tree above the ground: a circle for each call, wooden branches
// between them, and the mint value that flies home when a call returns.

// The wood is the poster's: every leaf call's twig is the same width, and a
// branch is as wide as all the twigs it holds up. The trunk is never wider
// than a circle, so the first call still sits on top of it.
const TWIG = Math.min(5, (RADIUS * 1.6) / leafCount[0]);

// The trunk: straight down from the first call, flaring out at the foot so it
// stands planted in the ground.
function trunk() {
  const x = callX(0), top = callY(0), ground = groundY;
  const half = (leafCount[0] * TWIG) / 2, foot = half * 1.6;
  const flare = ground - Math.min(70, (ground - top) / 2);
  return `M ${x - half} ${top} L ${x - half} ${flare} Q ${x - half} ${ground} ${x - foot} ${ground} ` +
    `L ${x + foot} ${ground} Q ${x + half} ${ground} ${x + half} ${flare} L ${x + half} ${top} Z`;
}

// A point t of the way up a branch: an S-curve, straight up at both ends and
// leaning across in the middle, with which way it heads there.
function along(start, end, t) {
  return {
    x: start.x + (end.x - start.x) * (3 * t * t - 2 * t * t * t),
    y: start.y + (end.y - start.y) * t,
    dx: (end.x - start.x) * 6 * t * (1 - t),
    dy: end.y - start.y,
  };
}

// One branch as a filled shape, the same width all the way: walk up the
// curve and step out to each side.
function ribbon(start, end, width) {
  const left = [];
  const right = [];
  for (let n = 0; n <= 32; n++) {
    const p = along(start, end, n / 32);
    const size = Math.hypot(p.dx, p.dy) || 1;
    const sideX = (-p.dy / size) * width / 2;
    const sideY = (p.dx / size) * width / 2;
    left.push(`${(p.x + sideX).toFixed(1)} ${(p.y + sideY).toFixed(1)}`);
    right.push(`${(p.x - sideX).toFixed(1)} ${(p.y - sideY).toFixed(1)}`);
  }
  return `M ${left.concat(right.reverse()).join(' L ')} Z`;
}

if (!oneCall) add('path', { d: trunk(), class: 'edge wood trunk shown live' });

// The branches out of each call leave side by side, left to right, and share
// out its width, so the wood flows from the trunk up to the leaves.
const branches = [];
const starts = [];   // where each call's branch leaves its parent
calls.forEach((call, parent) => {
  const kids = [...children[parent]].sort((a, b) => calls[a].x - calls[b].x);
  let left = callX(parent) - (leafCount[parent] * TWIG) / 2;
  kids.forEach(i => {
    const width = leafCount[i] * TWIG;
    starts[i] = { x: left + width / 2, y: callY(parent) };
    branches[i] = add('path', { d: ribbon(starts[i], { x: callX(i), y: callY(i) }, width), class: 'edge wood' });
    left += width;
  });
});

// A circle for each call, with its arguments inside and what it returned beside it.
const circles = [];
calls.forEach((call, i) => {
  const g = add('g', { class: 'call', transform: `translate(${callX(i)} ${callY(i)})` });
  add('circle', { r: RADIUS }, g);

  const val = add('text', { class: 'val' }, g);
  val.textContent = label(i);
  if (RADIUS < 12) val.style.fontSize = Math.max(7, RADIUS * 0.8) + 'px';

  // Other arguments that change, like what's left of the target in 112, go on the left.
  const side = sideLabel(i);
  if (side) add('text', { class: 'side', x: -RADIUS - 7, 'text-anchor': 'end' }, g).textContent = side;

  // A leaf writes what it returned above itself; other calls write it to the right.
  const ret = children[i].length
    ? add('text', { class: 'ret', x: RADIUS + 7 }, g)
    : add('text', { class: 'ret', y: -RADIUS - 11, 'text-anchor': 'middle' }, g);
  ret.textContent = clip(short(call.returned), 12);
  circles[i] = g;
});
if (oneCall) circles[0].style.display = 'none';

// The ground line, with the input on the left and the answer on the right.
add('line', { x1: 40, y1: groundY, x2: W - 40, y2: groundY, class: 'ground-line' });
const given = add('text', { x: 40, y: H - 26, class: 'ground' });
given.textContent = clip(`LeetCode ${run.number} · ${run.given}`, Math.floor((W - 80) / 9) - 24);
const answer = add('text', { x: W - 40, y: H - 26, class: 'ground', 'text-anchor': 'end' });
const callCount = oneCall ? '' : `${calls.length} call${calls.length > 1 ? 's' : ''} · `;
answer.textContent = `${callCount}answer ${run.answer}`;

// The returned value, flying down the branch from a call to the call that made it.
const token = add('g', { class: 'token', opacity: 0 });
const tokenBox = add('rect', { rx: 9, height: 20, y: -10 }, token);
const tokenText = add('text', {}, token);
let flyFrame = 0;

function fly(i) {
  if (calls[i].parent === null || reduceMotion) return;
  const end = { x: callX(i), y: callY(i) };

  tokenText.textContent = clip(short(calls[i].returned), 12);
  const width = Math.max(22, tokenText.getComputedTextLength() + 14);
  tokenBox.setAttribute('width', width);
  tokenBox.setAttribute('x', -width / 2);

  cancelAnimationFrame(flyFrame);
  const begin = performance.now();
  const tick = now => {
    const t = Math.min(1, (now - begin) / 650);
    // Down the middle of the branch, from the call to where it left its parent.
    const point = along(starts[i], end, 1 - ease(t));
    token.setAttribute('transform', `translate(${point.x} ${point.y})`);
    token.setAttribute('opacity', t < 1 ? 1 : 0);
    if (t < 1) flyFrame = requestAnimationFrame(tick);
  };
  flyFrame = requestAnimationFrame(tick);
}

function hideToken() {
  cancelAnimationFrame(flyFrame);
  token.setAttribute('opacity', 0);
}
