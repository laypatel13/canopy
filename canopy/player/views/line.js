// Your queue, drawn as a line: the front is on the left, the back on the right.
// Someone who just joined the back is mint. When someone leaves the front,
// they lift out in peach and fade, and everyone behind them steps forward.
function lineView(band, top) {
  const width = band.chip;
  const height = 30;
  const space = width + 8;   // from the start of one chip to the next
  const left = W / 2 - (band.most * space - 8) / 2;
  const y = top + 18;

  add('text', { class: 'end-label', x: left - 12, y: y + height / 2, 'text-anchor': 'end' }).textContent = 'front';
  const back = add('text', { class: 'end-label', y: y + height / 2 });
  back.textContent = 'back';
  const layer = add('g', {});

  function chip(text, n, kind) {
    const x = left + n * space;
    const g = add('g', { class: `chip ${kind}` }, layer);
    add('rect', { x, y, width, height, rx: height / 2 }, g);
    add('text', { class: 'val', x: x + width / 2, y: y + height / 2 }, g).textContent = clip(text, Math.floor((width - 16) / 9));
    return g;
  }

  // How many people left the front between before and now.
  function leftFront(before, now) {
    for (let k = 0; k < before.length; k++) {
      if (before.slice(k).every((item, n) => now[n] === item)) return k;
    }
    return before.length;
  }

  function update(s, animate) {
    const items = itemsAt(band.name, s);
    const before = s > 0 ? itemsAt(band.name, s - 1) : items;
    const gone = leftFront(before, items);
    const stayed = before.length - gone;

    layer.replaceChildren();
    const chips = items.map((text, n) => chip(text, n, n < stayed ? '' : 'new'));
    back.setAttribute('x', left + items.length * space + 4);

    if (!animate || reduceMotion) return;
    chips.forEach((g, n) => slideIn(g, n < stayed ? gone * space : 16, 0));
    before.slice(0, gone).forEach((text, n) => leave(chip(text, n, 'gone'), 0, -24));
  }

  return { update };
}
