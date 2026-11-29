// What each call in the run is: when it starts and returns, its arguments,
// its name, and the calls it makes.

const steps = run.steps;
const calls = run.calls;
const lines = run.code.replace(/\s+$/, '').split('\n');

const firstStep = [];   // the step where each call starts
const returnStep = [];  // the step where each call returns
const args = [];        // the arguments each call was given
const names = [];       // the name of each call's function

steps.forEach((step, k) => {
  const i = step.call;
  if (step.event === 'call' && firstStep[i] === undefined) {
    firstStep[i] = k;
    args[i] = step.locals;
    const def = (lines[step.line - 1] || '').match(/def\s+(\w+)/);
    names[i] = def ? def[1] : run.name;
  }
  if (step.event === 'return') returnStep[i] = k;
});

// The calls each call makes.
const children = calls.map(() => []);
calls.forEach((call, i) => {
  if (call.parent !== null) children[call.parent].push(i);
});

// How many leaves each call holds up. A child always comes after its parent,
// so counting from the end means the children are done first.
const leafCount = calls.map(() => 0);
for (let i = calls.length - 1; i >= 0; i--) {
  if (children[i].length === 0) leafCount[i] = 1;
  else leafCount[i] = children[i].reduce((sum, child) => sum + leafCount[child], 0);
}

// Functions that get called from inside the run. They are underlined in peach in the code.
const recursive = new Set();
calls.forEach((call, i) => {
  if (call.parent !== null) recursive.add(names[i]);
});

// "root = node 3": a call's arguments, written out.
function argText(i) {
  return Object.entries(args[i] || {}).map(([k, v]) => `${k} = ${v}`).join(', ');
}

// "maxDepth(root = node 3)"
function signature(i) {
  return `${names[i]}(${argText(i)})`;
}

// Arguments whose value changes from call to call. Only these go inside the
// circles, so binary search shows low and high instead of the whole list.
const varying = new Set();
const valuesSeen = new Map();
args.forEach(given => {
  for (const arg in given) {
    if (!valuesSeen.has(arg)) valuesSeen.set(arg, new Set());
    valuesSeen.get(arg).add(given[arg]);
  }
});
valuesSeen.forEach((values, arg) => {
  if (values.size > 1) varying.add(arg);
});

// The arguments that change, as short text: ["11", "13"] for hasPathSum(node 11, 13).
function changing(i) {
  return Object.entries(args[i] || {})
    .filter(([arg]) => varying.has(arg))
    .map(([, value]) => short(value));
}

// The words inside a call's circle: the first argument that changes.
function label(i) {
  return clip(changing(i)[0] || '', 5);
}

// Any other arguments that change, written beside the circle.
function sideLabel(i) {
  return clip(changing(i).slice(1).join(', '), 10);
}
