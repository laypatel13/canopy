// How big the drawing is and where each call sits. The call tree grows up
// from the ground line, and each input hangs below it in a band of its own.

const maxX = Math.max(...calls.map(call => call.x));
const maxDepth = Math.max(...calls.map(call => call.depth));
const GAP_X = Math.min(86, 2000 / Math.max(maxX, 1));    // space between leaves
const GAP_Y = 100;                                        // space between levels
const RADIUS = Math.max(7, Math.min(17, GAP_X * 0.36));   // size of a call's circle

// What the inputs look like at every step (only trees and lists are drawn).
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

// The whole drawing: wide enough for the call tree and the widest band.
const widestBand = Math.min(2000, Math.max(0, ...bands.map(band => band.width)));
const W = Math.max(720, maxX * GAP_X + 200, widestBand + 200);
const groundY = maxDepth * GAP_Y + 170;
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
