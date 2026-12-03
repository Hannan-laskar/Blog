/**
 * The words to highlight for a search query: lowercase, without -excluded
 * words, quotes or very short words.
 *
 * searchTerms('React "hooks guide" -vue a') -> ['react', 'hooks', 'guide']
 */
export function searchTerms(query = '') {
  const words = query
    .toLowerCase()
    .split(/\s+/)
    // -word means "exclude", so it never appears in results
    .filter((w) => w && !w.startsWith('-'))
    .map((w) => w.replace(/["']/g, '').replace(/[^\p{L}\p{N}]+$/u, ''))
    .filter((w) => w.length >= 2);
  return [...new Set(words)];
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Splits `text` into parts, marking those that start a word matching one of
 * `terms`. Matching the start of words also catches stemmed matches: the
 * term "react" marks "React" in "Reacting".
 *
 * splitHighlight('Reacting to React', ['react'])
 *   -> [{ text: 'React', match: true }, { text: 'ing to ', match: false }, { text: 'React', match: true }]
 */
export function splitHighlight(text, terms) {
  if (!text || terms.length === 0) return [{ text, match: false }];
  // Longest first, so "reactjs" wins over "react"
  const sorted = [...terms].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${sorted.join('|')})`, 'giu');

  const parts = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), match: false });
    parts.push({ text: m[0], match: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), match: false });
  return parts;
}
