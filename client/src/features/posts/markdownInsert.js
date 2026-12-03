// Pure helpers for putting Markdown into the editor's text.

/**
 * Inserts `snippet` as its own block (blank line before and after) in place
 * of text[start..end]. Returns the new text and the cursor position just
 * after the snippet.
 *
 * insertBlock('Hello world', 5, 5, 'X') -> { text: 'Hello\n\nX\n\n world', cursor: 8 }
 */
export function insertBlock(text, start, end, snippet) {
  const before = text.slice(0, start);
  const after = text.slice(end);

  // Only as many newlines as needed for a blank line on each side
  const pre = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const post =
    after === '' || after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';

  return {
    text: before + pre + snippet + post + after,
    cursor: before.length + pre.length + snippet.length,
  };
}

/**
 * Alt text from a file name: "my-holiday_photo.png" -> "my holiday photo".
 * Characters that would break the Markdown ([ ] and \) are removed.
 */
export function altFromFilename(name = '') {
  const alt = name
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/[[\]\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return alt.slice(0, 100) || 'image';
}

/** ![alt](url), with the URL in <> if it has spaces or parentheses */
export function imageMarkdown(alt, url) {
  const safeUrl = /[\s()]/.test(url) ? `<${url}>` : url;
  return `![${alt}](${safeUrl})`;
}
