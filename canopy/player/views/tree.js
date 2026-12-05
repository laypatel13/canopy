// A binary tree input, drawn as nodes and branches. When the tree changes,
// its nodes slide to their new places. The first band also gets a dashed
// taproot from the trunk down to its root.
function treeView(band, top, isFirst) {
  const branchLayer = add('g', {});
  const nodeLayer = add('g', {});
  const taproot = isFirst ? add('path', { class: 'in-edge taproot' }, branchLayer) : null;
  const shapes = new Map();  // one shape per tree node, found by the node's key
  let links = [];            // [path, parent key, child key]
  let rootKey = null;
  let frame = 0;

  // Where each node goes: x by its place in order (left, node, right), y by its depth.
  function placeNodes(root) {
    const order = [];
    const pairs = [];
    function walk(node, depth) {
      if (!node) return;
      walk(node.left, depth + 1);
      order.push([node, depth]);
      walk(node.right, depth + 1);
      if (node.left) pairs.push([node.key, node.left.key]);
      if (node.right) pairs.push([node.key, node.right.key]);
    }
    walk(root, 0);

    const gap = Math.min(64, (W - 200) / Math.max(order.length - 1, 1));
    const places = new Map();
    order.forEach(([node, depth], i) => {
      places.set(node.key, {
        x: W / 2 + (i - (order.length - 1) / 2) * gap,
        y: top + 30 + depth * 66,
        val: node.val,
      });
    });
    return { places, pairs, rootKey: root ? root.key : null };
  }

  // Move every shape and branch to where it is right now.
  function redraw() {
    shapes.forEach(shape => shape.g.setAttribute('transform', `translate(${shape.x} ${shape.y})`));
    links.forEach(([path, a, b]) => path.setAttribute('d', curve(shapes.get(a), shapes.get(b))));
    if (taproot) {
      const root = shapes.get(rootKey);
      if (root) taproot.setAttribute('d', curve({ x: callX(0), y: groundY }, root));
      else taproot.removeAttribute('d');
    }
  }

  function update(s, animate) {
    const tree = placeNodes(pictures[s][band.name]);
    rootKey = tree.rootKey;
    const focus = steps[s].focus || {};          // which node each local is holding
    const params = args[steps[s].call] || {};   // the running call's arguments
    const waiting = waitingAt(s);                // nodes in your stacks and queues

    for (const [key, place] of tree.places) {
      let shape = shapes.get(key);
      if (!shape) {
        const g = add('g', { class: 'in-node' }, nodeLayer);
        add('circle', { r: 15 }, g);
        const val = add('text', { class: 'val' }, g);
        const tag = add('text', { class: 'tag', x: 19, y: 20 }, g);
        shape = { g, val, tag, x: place.x, y: place.y };
        shapes.set(key, shape);
      }
      shape.g.style.display = '';
      shape.val.textContent = clip(String(place.val), 4);
      shape.from = { x: shape.x, y: shape.y };
      shape.to = place;

      // Write the names of the locals holding this node.
      const holders = Object.keys(focus).filter(local => focus[local] === key);
      shape.tag.textContent = holders.join(' ');

      if (containers.size > 0) {
        // Code with your own stack or queue: a node is sky while it waits in
        // one, and peach once a local takes it out to work on it.
        const working = holders.some(local => !(local in params));
        shape.g.classList.remove('held');
        shape.g.classList.toggle('waiting', waiting.has(key));
        shape.g.classList.toggle('here', working && !waiting.has(key));
      } else {
        // Recursive code: sky while a waiting call holds it, and peach when the
        // running call was given it.
        shape.g.classList.toggle('held', holders.length > 0);
        shape.g.classList.toggle('here', holders.some(local => local in params));
      }
    }

    // Hide nodes that are not in the tree any more.
    shapes.forEach((shape, key) => {
      if (!tree.places.has(key)) shape.g.style.display = 'none';
    });

    links.forEach(([path]) => path.remove());
    links = tree.pairs.map(([a, b]) => [add('path', { class: 'in-edge' }, branchLayer), a, b]);

    cancelAnimationFrame(frame);
    const moving = [...tree.places.keys()].map(key => shapes.get(key));
    if (!animate || reduceMotion) {
      moving.forEach(shape => { shape.x = shape.to.x; shape.y = shape.to.y; });
      redraw();
      return;
    }

    // Slide each node from where it was to its new place.
    const start = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - start) / 450);
      const e = ease(t);
      moving.forEach(shape => {
        shape.x = shape.from.x + (shape.to.x - shape.from.x) * e;
        shape.y = shape.from.y + (shape.to.y - shape.from.y) * e;
      });
      redraw();
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  return { update };
}
