// Small helpers the other files share.

const svg = document.getElementById('tree');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Find an element on the page by its id.
function byId(id) {
  return document.getElementById(id);
}

// Make an SVG element with these attributes and put it inside parent.
function add(tag, attrs, parent = svg) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const name in attrs) element.setAttribute(name, attrs[name]);
  parent.appendChild(element);
  return element;
}

// Make text safe to put inside HTML.
function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Cut text to n characters, ending with … if it was longer.
function clip(text, n) {
  return text.length > n ? text.slice(0, n - 1) + '…' : text;
}

// Inside small circles, "node 4" is written as just "4".
function short(value) {
  return String(value).replace(/^node /, '');
}

// Starts slow, speeds up, ends slow. t goes from 0 to 1.
function ease(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// An S-curve from point a to point b, like the branches on the poster.
function curve(a, b) {
  const mid = (a.y + b.y) / 2;
  return `M ${a.x} ${a.y} C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${b.y}`;
}
