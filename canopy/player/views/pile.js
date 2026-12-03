// Your stack, drawn as a pile of plates with the newest one on top.
// A plate that just went on drops in, in mint. One that just came off
// rises in peach and fades.
function pileView(band, top) {
  const width = 120;
  const height = 30;
  const gap = 6;
  const left = W / 2 - width / 2;
  const floorY = top + band.height - 8;

  add('line', { class: 'pile-floor', x1: left - 16, y1: floorY, x2: left + width + 16, y2: floorY });
  const layer = add('g', {});

  // Plate n sits n plates up from the floor.
  function plate(text, n, kind) {
    const y = floorY - (n + 1) * (height + gap);
    const g = add('g', { class: `plate ${kind}` }, layer);
    add('rect', { x: left, y, width, height, rx: height / 2 }, g);
    add('text', { class: 'val', x: W / 2, y: y + height / 2 }, g).textContent = clip(text, 12);
    return g;
  }

  function update(s, animate) {
    const items = itemsAt(band.name, s);
    const before = s > 0 ? itemsAt(band.name, s - 1) : items;
    const kept = samePrefix(before, items);

    layer.replaceChildren();
    const plates = items.map((text, n) => plate(text, n, n < kept ? '' : 'new'));
    if (items.length) {
      const y = floorY - items.length * (height + gap) + height / 2;
      add('text', { class: 'end-label', x: left + width + 12, y }, layer).textContent = 'top';
    }

    if (!animate || reduceMotion) return;
    plates.slice(kept).forEach(g => slideIn(g, 0, -16));
    before.slice(kept).forEach((text, k) => leave(plate(text, kept + k, 'gone'), 0, -24));
  }

  return { update };
}
