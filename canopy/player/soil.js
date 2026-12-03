// The inputs, then your own stacks and queues, drawn under the ground in
// bands, one under another. Each kind has its own view in views/.

// One view per kind. To draw a new kind, write its file in views/,
// load it in index.html and add it here.
const views = {
  tree: treeView,
  list: listView,
  pile: pileView,
  line: lineView,
};

// Write a band's name at its top left.
function bandName(text, top) {
  add('text', { x: 40, y: top + 4, class: 'soil-label' }).textContent = text;
}

// Draw each band: its name, then its view.
let bandTop = soilTop;
const soil = bands.map((band, n) => {
  bandName(band.name, bandTop);
  const isFirst = n === 0;
  const drawn = views[band.kind](band, bandTop, isFirst);
  bandTop += band.height + 30;
  return drawn;
});
