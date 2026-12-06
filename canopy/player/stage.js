// How big the drawing is and where each call sits. The call tree grows up
// from the ground line, and each input hangs below it in a band of its own.

const maxX = Math.max(...calls.map(call => call.x));
const maxDepth = Math.max(...calls.map(call => call.depth));
const GAP_X = Math.min(86, 2000 / Math.max(maxX, 1));    // space between leaves
const GAP_Y = 100;                                        // space between levels
const RADIUS = Math.max(7, Math.min(17, GAP_X * 0.36));   // size of a call's circle

// What the inputs look like at every step (only trees and lists are drawn,
// and a string is drawn as a list of its letters).
const pictures = steps.map(step => step.picture || {});

function treeDepth(node) {
  return node ? 1 + Math.max(treeDepth(node.left), treeDepth(node.right)) : 0;
}

function treeSize(node) {
  return node ? 1 + treeSize(node.left) + treeSize(node.right) : 0;
}

// One band per input. Each is made big enough for its largest step.
const bands = Object.keys(pictures[0]).map(name => {
  const start = pictures[0][name];
  if (Array.isArray(start)) {
    return { name, kind: 'list', height: 140, width: start.length * 52 };
  }
  return {
    name,
    kind: 'tree',
    height: Math.max(...pictures.map(p => treeDepth(p[name]))) * 66,
    width: Math.max(...pictures.map(p => treeSize(p[name]))) * 64,
  };
});

// What your stack or queue called name holds at step s. While another call
// is running, it isn't in that call's locals, so keep what it held last.
function heldAt(name, s) {
  for (let k = s; k >= 0; k--) {
    const held = steps[k].containers && steps[k].containers[name];
    if (held) return held;
  }
  return { items: [], keys: [] };
}

function itemsAt(name, s) {
  return heldAt(name, s).items;
}

// The keys of the tree nodes waiting in any of your stacks or queues at step s.
function waitingAt(s) {
  const keys = new Set();
  containers.forEach(band => (heldAt(band.name, s).keys || []).forEach(key => keys.add(key)));
  return keys;
}

// Your own stacks and queues get a band each, under the inputs. A stack is
// as tall as its highest pile, and a queue as wide as its longest line.
const containers = new Map();
steps.forEach(step => {
  for (const [name, held] of Object.entries(step.containers || {})) {
    const seen = containers.get(name) || { name, kind: held.kind, most: 0, longest: 0 };
    seen.most = Math.max(seen.most, held.items.length);
    held.items.forEach(item => { seen.longest = Math.max(seen.longest, item.length); });
    containers.set(name, seen);
  }
});
containers.forEach(band => {
  if (band.kind === 'pile') {
    band.height = band.most * 36 + 40;
    band.width = 200;
  } else {
    band.chip = Math.max(56, band.longest * 9 + 28);
    band.height = 60;
    band.width = band.most * (band.chip + 8) + 120;
  }
  bands.push(band);
});

// What your Solution keeps on self at step s, like {best: "2"}.
function selfAt(s) {
  return steps[s].self || {};
}

// Anything kept on self gets a band too, named self: a whiteboard every call
// can read and write. Its pills are as wide as the longest value.
const selfNames = [];
let longestKept = 0;
steps.forEach(step => {
  for (const [name, value] of Object.entries(step.self || {})) {
    if (!selfNames.includes(name)) selfNames.push(name);
    longestKept = Math.max(longestKept, value.length);
  }
});
if (selfNames.length) {
  const pill = Math.max(64, Math.min(14, longestKept) * 9 + 28);
  bands.push({ name: 'self', kind: 'board', names: selfNames, pill, height: selfNames.length * 42 + 12, width: pill + 200 });
}

// Code that never calls itself makes just one call, and a lone circle on a
// stick says nothing. When there's an input to draw, leave it out: the ground
// line moves up to the top and the input hangs from it.
const oneCall = calls.length === 1 && bands.length > 0;

// The whole drawing: wide enough for the call tree and the widest band.
const widestBand = Math.min(2000, Math.max(0, ...bands.map(band => band.width)));
const W = Math.max(720, maxX * GAP_X + 200, widestBand + 200);
const groundY = oneCall ? 40 : maxDepth * GAP_Y + 170;
const soilTop = groundY + 50;
const bandsHeight = bands.reduce((sum, band) => sum + band.height + 30, 0);
const H = bands.length ? soilTop + bandsHeight + 40 : groundY + 60;
svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

// Where call i sits: x from its leaves, y from its depth, above the ground.
const treeLeft = (W - maxX * GAP_X) / 2;

function callX(i) {
  return treeLeft + calls[i].x * GAP_X;
}

function callY(i) {
  return groundY - 70 - calls[i].depth * GAP_Y;
}
