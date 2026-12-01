export const ELLIPSIS = '…';

/**
 * The page buttons to show: always the first and last page, the current page
 * and `siblings` pages either side of it, with ELLIPSIS for each gap.
 * A gap of exactly one page shows that page instead, since "…" would take
 * the same space.
 *
 * getPageItems(3, 5)   -> [1, 2, 3, 4, 5]
 * getPageItems(1, 5)   -> [1, 2, '…', 5]
 * getPageItems(6, 20)  -> [1, '…', 5, 6, 7, '…', 20]
 * getPageItems(3, 20)  -> [1, 2, 3, 4, '…', 20]
 */
export function getPageItems(page, totalPages, siblings = 1) {
  const pages = new Set([1, totalPages]);
  for (let p = page - siblings; p <= page + siblings; p++) {
    if (p >= 1 && p <= totalPages) pages.add(p);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const items = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined) {
      if (p - prev === 2) items.push(prev + 1);
      else if (p - prev > 2) items.push(ELLIPSIS);
    }
    items.push(p);
  });
  return items;
}
