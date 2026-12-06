// The call stack panel, and the sentence under the buttons that says what just happened.

// For each call in wanted, the latest step (up to step s) where it was running.
function latestSteps(s, wanted) {
  const found = new Map();
  for (let k = s; k >= 0 && found.size < wanted.size; k--) {
    const call = steps[k].call;
    if (wanted.has(call) && !found.has(call)) found.set(call, k);
  }
  return found;
}

// The locals that changed since this call's step before.
function changedLocals(s) {
  const step = steps[s];
  for (let k = s - 1; k >= 0; k--) {
    if (steps[k].call === step.call) {
      return Object.keys(step.locals).filter(local => step.locals[local] !== steps[k].locals[local]);
    }
  }
  return [];
}

// What changed on self since the step before, like self.best going from 2 to 3.
function changedSelf(s) {
  if (s === 0) return [];
  const now = selfAt(s);
  const before = selfAt(s - 1);
  return Object.keys(now).filter(name => now[name] !== before[name]);
}

// Is this local worth showing? Arguments are already in the signature,
// so only show one again if its value has changed.
function worthShowing(i, local, value) {
  const given = args[i] || {};
  return !(local in given) || value !== given[local];
}

function narrate(s) {
  const step = steps[s];
  const i = step.call;
  if (step.event === 'call') {
    const call = `<i>${escapeHtml(signature(i))}</i>`;
    return calls[i].parent === null ? `${call} starts` : `calls ${call}`;
  }
  if (step.event === 'return') {
    const parent = calls[i].parent;
    const to = parent === null ? ' · the answer' : ` to ${escapeHtml(signature(parent))}`;
    return `${escapeHtml(signature(i))} returns <b>${escapeHtml(calls[i].returned)}</b>${to}`;
  }
  const fresh = changedLocals(s).filter(local => worthShowing(i, local, step.locals[local]));
  const said = fresh.map(local => `<b>${escapeHtml(local)} = ${escapeHtml(step.locals[local])}</b>`)
    .concat(changedSelf(s).map(name => `<b>self.${escapeHtml(name)} = ${escapeHtml(selfAt(s)[name])}</b>`));
  if (said.length) return said.join(', ');
  return `line ${step.line}`;
}

// The stack: the running call on top, then the call that made it, and so on.
// Locals that just changed in the running call are marked in mint.
function showStack(s, stack) {
  const latest = latestSteps(s, new Set(stack));
  const fresh = new Set(changedLocals(s));
  byId('frames').innerHTML = stack.map((call, n) => {
    const locals = steps[latest.get(call)].locals;
    const vars = Object.keys(locals)
      .filter(local => worthShowing(call, local, locals[local]))
      .map(local => {
        const isNew = n === 0 && fresh.has(local);
        return `<span class="var${isNew ? ' new' : ''}">${escapeHtml(local)} = ${escapeHtml(locals[local])}</span>`;
      })
      .join('');
    const isTop = n === 0 ? ' top' : '';
    const varsRow = vars ? `<div class="vars">${vars}</div>` : '';
    return `<li class="frame${isTop}"><div class="signature">${escapeHtml(signature(call))}</div>${varsRow}</li>`;
  }).join('');
}
