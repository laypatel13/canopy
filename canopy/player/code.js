// The title, the caption and the code panel.

// The name always stays on one line: a long one gets smaller until it fits.
// Fit again once the font has loaded and whenever the window changes size.
const title = byId('title');
title.textContent = run.name;

function fitTitle() {
  title.style.fontSize = '';
  const room = title.clientWidth;
  const needed = title.scrollWidth;
  if (needed > room) {
    const size = parseFloat(getComputedStyle(title).fontSize);
    title.style.fontSize = `${Math.floor(size * room / needed)}px`;
  }
}

fitTitle();
document.fonts.ready.then(fitTitle);
addEventListener('resize', fitTitle);
byId('summary').textContent = run.summary;
document.title = `${run.name} · LeetCode ${run.number} · canopy`;

const KEYWORDS = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield self'.split(' '));

// Colour one line of Python: keywords muted, names bold, calls to itself underlined.
function paint(text) {
  const parts = /(#.*$)|("""|'''|"[^"]*"|'[^']*')|(\b[A-Za-z_]\w*\b)|([&<>])/g;
  return text.replace(parts, (match, comment, string, word, symbol) => {
    if (comment) return `<span class="comment">${escapeHtml(comment)}</span>`;
    if (string) return `<span class="string">${escapeHtml(string)}</span>`;
    if (symbol) return escapeHtml(symbol);
    if (KEYWORDS.has(word)) return `<span class="keyword">${word}</span>`;
    if (recursive.has(word)) return `<span class="itself">${word}</span>`;
    return `<span class="name">${word}</span>`;
  });
}

// One row per line of code. Docstring lines are dimmed, and a long one wraps
// onto the next row, keeping its indent, instead of running off the side.
let inDocstring = false;
const codeRows = lines.map((text, i) => {
  const quotes = (text.match(/"""|'''/g) || []).length;
  const isDoc = inDocstring || quotes > 0;
  if (quotes % 2 === 1) inDocstring = !inDocstring;

  const row = document.createElement('div');
  row.className = isDoc ? 'row doc' : 'row';
  if (isDoc) {
    const indent = text.length - text.trimStart().length;
    row.innerHTML = `<span class="num">${i + 1}</span><span style="padding-left: ${indent}ch">${escapeHtml(text.trimStart())}</span>`;
  } else {
    row.innerHTML = `<span class="num">${i + 1}</span><span>${paint(text)}</span>`;
  }
  byId('code').appendChild(row);
  return row;
});
