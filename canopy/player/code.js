// The title, the caption and the code panel.

byId('title').textContent = run.name;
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

// One row per line of code. Docstring lines are dimmed and cut short.
let inDocstring = false;
const codeRows = lines.map((text, i) => {
  const quotes = (text.match(/"""|'''/g) || []).length;
  const isDoc = inDocstring || quotes > 0;
  if (quotes % 2 === 1) inDocstring = !inDocstring;

  const row = document.createElement('div');
  row.className = isDoc ? 'row doc' : 'row';
  const shown = isDoc ? escapeHtml(clip(text, 54)) : paint(text);
  row.innerHTML = `<span class="num">${i + 1}</span><span>${shown}</span>`;
  byId('code').appendChild(row);
  return row;
});
