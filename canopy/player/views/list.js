// A list input: one box per item, with its index above it. A local holding
// a whole number, like low or mid, points at the box with that index.
function listView(band, top) {
  const items = pictures[0][band.name];
  const count = items.length;
  const boxWidth = Math.max(18, Math.min(46, (W - 200) / Math.max(count, 1) - 6));
  const gap = 6;
  const left = W / 2 - (count * (boxWidth + gap) - gap) / 2;
  const boxTop = top + 22;

  function centre(i) {
    return left + i * (boxWidth + gap) + boxWidth / 2;
  }

  const boxes = items.map((_, i) => {
    const g = add('g', { class: 'box' });
    add('rect', { x: centre(i) - boxWidth / 2, y: boxTop, width: boxWidth, height: 40, rx: 6 }, g);
    add('text', { class: 'index', x: centre(i), y: boxTop - 7 }, g).textContent = i;
    const val = add('text', { class: 'val', x: centre(i), y: boxTop + 20 }, g);
    return { g, val };
  });

  const pointers = new Map();  // one pointer per local, found by its name

  // Pointers at the same box stack downwards, 15px apart.
  function movePointer(pointer, i, row) {
    pointer.style.transform = `translate(${centre(i)}px, ${boxTop + 48 + row * 15}px)`;
  }

  function update(s) {
    const values = pictures[s][band.name] || [];
    const before = s > 0 ? (pictures[s - 1][band.name] || []) : values;
    boxes.forEach((box, i) => {
      box.val.textContent = i < values.length ? clip(String(values[i]), Math.max(2, Math.floor(boxWidth / 8))) : '';
      box.g.classList.toggle('new', values[i] !== before[i]);
      box.g.classList.remove('pointed');
    });

    const locals = steps[s].locals;
    const params = args[steps[s].call] || {};
    const rows = {};         // how many pointers are at each box so far
    const shown = new Set();
    for (const local of Object.keys(locals)) {
      // Arguments, and locals that aren't whole numbers, don't point anywhere.
      if (local in params || !/^-?\d+$/.test(locals[local])) continue;
      const i = Number(locals[local]);
      if (i < 0 || i >= boxes.length) continue;
      const row = rows[i] || 0;
      rows[i] = row + 1;

      let pointer = pointers.get(local);
      if (!pointer) {
        pointer = add('g', { class: 'pointer' });
        add('path', { d: 'M 0 0 L 6 9 L -6 9 Z' }, pointer);
        add('text', { y: 24 }, pointer).textContent = local;
        pointers.set(local, pointer);
        // Put a new pointer straight in place, without sliding in from the corner.
        pointer.style.transition = 'none';
        movePointer(pointer, i, row);
        pointer.getBoundingClientRect();
        pointer.style.transition = '';
      }
      movePointer(pointer, i, row);
      // Only the first pointer at a box draws the arrow; the rest add their name under it.
      pointer.querySelector('path').style.opacity = row === 0 ? 1 : 0;
      pointer.style.opacity = 1;
      shown.add(local);
      boxes[i].g.classList.add('pointed');
    }
    pointers.forEach((pointer, local) => {
      if (!shown.has(local)) pointer.style.opacity = 0;
    });
  }

  return { update };
}
