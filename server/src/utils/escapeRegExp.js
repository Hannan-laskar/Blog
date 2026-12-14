/**
 * Escapes the characters that have a meaning in regular expressions, so
 * user input is matched literally: 'a.b*' becomes 'a\.b\*'. Without it, a
 * search for "(" throws and ".*" matches everything.
 */
export const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
