// Moving through the run: a step at a time, playing, the step bar and the keys.

let current = 0;    // the step on screen
let timer = null;   // set while playing

// Show step s everywhere: the call tree, the code, the stack, the sentence and the input.
function render(s, animate) {
  const step = steps[s];

  // The stack: the running call, the call that made it, and so on down to the first.
  const stack = [];
  for (let call = step.call; call !== null && call !== undefined; call = calls[call].parent) {
    stack.push(call);
  }
  const live = new Set(stack);

  calls.forEach((call, i) => {
    const shown = firstStep[i] <= s;
    const returned = returnStep[i] !== undefined && returnStep[i] <= s;
    circles[i].classList.toggle('shown', shown);
    circles[i].classList.toggle('active', i === step.call);
    circles[i].classList.toggle('live', live.has(i) && i !== step.call);
    circles[i].classList.toggle('returned', returned);
    if (branches[i]) {
      branches[i].classList.toggle('shown', shown);
      branches[i].classList.toggle('live', live.has(i));
    }
  });
  codeRows.forEach((row, i) => row.classList.toggle('now', i === step.line - 1));

  showStack(s, stack);
  byId('say').innerHTML = narrate(s);
  byId('count').textContent = `${s + 1} / ${steps.length}`;
  byId('scrub').value = s;
  soil.forEach(band => band.update(s, animate));
}

// Go to step s. Stepping forward past a return flies the value home.
function go(s, animate) {
  s = Math.max(0, Math.min(steps.length - 1, s));
  if (animate && s === current + 1 && steps[current].event === 'return') fly(steps[current].call);
  else hideToken();
  current = s;
  render(s, animate);
  if (current === steps.length - 1) pause();
}

function pause() {
  clearInterval(timer);
  timer = null;
  byId('play').textContent = 'Play';
}

function play() {
  if (timer) return pause();
  if (current === steps.length - 1) go(0);
  byId('play').textContent = 'Pause';
  timer = setInterval(() => go(current + 1, true), 850);
}

byId('scrub').max = steps.length - 1;
byId('scrub').addEventListener('input', e => { pause(); go(Number(e.target.value)); });
byId('next').addEventListener('click', () => { pause(); go(current + 1, true); });
byId('back').addEventListener('click', () => { pause(); go(current - 1); });
byId('restart').addEventListener('click', () => { pause(); go(0); });
byId('play').addEventListener('click', play);

// → and ← step, space plays and pauses, Home and End jump to either end.
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.key !== ' ') return;
  if (e.key === 'ArrowRight') { pause(); go(current + 1, true); }
  else if (e.key === 'ArrowLeft') { pause(); go(current - 1); }
  else if (e.key === ' ') { e.preventDefault(); play(); }
  else if (e.key === 'Home') { pause(); go(0); }
  else if (e.key === 'End') { pause(); go(steps.length - 1); }
});

go(0);
