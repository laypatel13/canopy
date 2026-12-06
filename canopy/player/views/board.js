// What your Solution keeps on self, like self.best: a whiteboard every call
// can read and write. Each value sits in a pill with its name beside it.
// A value that just changed is mint and drops in.
function boardView(band, top) {
  const height = 30;
  const gap = 12;
  const left = W / 2 - band.pill / 2;
  const layer = add('g', {});

  function update(s, animate) {
    const now = selfAt(s);
    const before = s > 0 ? selfAt(s - 1) : now;
    layer.replaceChildren();

    band.names.forEach((name, n) => {
      if (!(name in now)) return;  // not written on self yet
      const y = top + 12 + n * (height + gap);
      const changed = now[name] !== before[name];
      add('text', { class: 'note-name', x: left - 12, y: y + height / 2 }, layer).textContent = name;
      const pill = add('g', { class: `note${changed ? ' new' : ''}` }, layer);
      add('rect', { x: left, y, width: band.pill, height, rx: height / 2 }, pill);
      add('text', { class: 'val', x: W / 2, y: y + height / 2 }, pill).textContent = clip(now[name], 14);
      if (changed && animate && !reduceMotion) slideIn(pill, 0, -12);
    });
  }

  return { update };
}
