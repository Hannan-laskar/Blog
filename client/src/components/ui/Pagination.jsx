import { ELLIPSIS, getPageItems } from '../../utils/pagination.js';

const BASE =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600';
const IDLE = 'bg-white text-gray-700 ring-1 ring-gray-300 ring-inset hover:bg-gray-50';
const CURRENT = 'bg-brand-600 text-white';
const DISABLED = 'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white';

/**
 * Prev / page numbers / Next. Renders nothing when there's only one page.
 *
 * @param {{ page: number, totalPages: number, onPageChange: (page: number) => void }} props
 * @example <Pagination page={page} totalPages={data.pagination.totalPages} onPageChange={setPage} />
 */
function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const go = (p) => {
    if (p >= 1 && p <= totalPages && p !== page) onPageChange(p);
  };

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1">
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        className={`${BASE} ${IDLE} ${DISABLED}`}
      >
        <span aria-hidden="true">←</span>
        <span className="ml-1 hidden sm:inline">Prev</span>
        <span className="sr-only sm:hidden">Previous page</span>
      </button>

      {/* Page numbers are hidden on narrow screens, where "Page 3 of 9" fits better */}
      <ul className="hidden items-center gap-1 sm:flex">
        {getPageItems(page, totalPages).map((item, i) =>
          item === ELLIPSIS ? (
            // Several ellipses can appear, so the index keeps keys unique
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-gray-500">
              {ELLIPSIS}
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => go(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={`${BASE} ${item === page ? CURRENT : IDLE}`}
              >
                {item}
              </button>
            </li>
          )
        )}
      </ul>
      <p className="px-3 text-sm text-gray-600 sm:hidden">
        Page {page} of {totalPages}
      </p>

      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        className={`${BASE} ${IDLE} ${DISABLED}`}
      >
        <span className="mr-1 hidden sm:inline">Next</span>
        <span className="sr-only sm:hidden">Next page</span>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}

export default Pagination;
