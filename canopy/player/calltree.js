// The call tree above the ground: a circle for each call, branches between
// them, and the mint value that flies home when a call returns.

// Branches get thicker with the square root of the leaves above them, like the poster.
function thickness(i) {
  return (2 * Math.sqrt(leafCount[i])).toFixed(1);
}

// The trunk, from the first call down to the ground.
add('line', {
  x1: callX(0), y1: callY(0), x2: callX(0), y2: groundY,
  class: 'edge trunk shown live', 'stroke-width': thickness(0), 'stroke-linecap': 'butt',
});

// A branch from each call's parent up to the call.
const branches = [];
calls.forEach((call, i) => {
  if (call.parent === null) return;
  const from = { x: callX(call.parent), y: callY(call.parent) };
  const to = { x: callX(i), y: callY(i) };
  branches[i] = add('path', { d: curve(from, to), class: 'edge', 'stroke-width': thickness(i) });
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

// The ground line, with the input on the left and the answer on the right.
add('line', { x1: 40, y1: groundY, x2: W - 40, y2: groundY, class: 'ground-line' });
const given = add('text', { x: 40, y: H - 26, class: 'ground' });
given.textContent = clip(`LeetCode ${run.number} · ${run.given}`, Math.floor((W - 80) / 9) - 24);
const answer = add('text', { x: W - 40, y: H - 26, class: 'ground', 'text-anchor': 'end' });
answer.textContent = `${calls.length} call${calls.length > 1 ? 's' : ''} · answer ${run.answer}`;

// The returned value, flying down the branch from a call to the call that made it.
const token = add('g', { class: 'token', opacity: 0 });
const tokenBox = add('rect', { rx: 9, height: 20, y: -10 }, token);
const tokenText = add('text', {}, token);
let flyFrame = 0;

function fly(i) {
  if (calls[i].parent === null || reduceMotion) return;
  const branch = branches[i];
  const length = branch.getTotalLength();

  tokenText.textContent = clip(short(calls[i].returned), 12);
  const width = Math.max(22, tokenText.getComputedTextLength() + 14);
  tokenBox.setAttribute('width', width);
  tokenBox.setAttribute('x', -width / 2);

  cancelAnimationFrame(flyFrame);
  const start = performance.now();
  const tick = now => {
    const t = Math.min(1, (now - start) / 650);
    // The branch is drawn from parent to child, so walk it backwards.
    const point = branch.getPointAtLength(length * (1 - ease(t)));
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
