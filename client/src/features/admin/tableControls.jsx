import { SearchIcon } from '../../components/layout/SearchForm.jsx';

// Shared by the admin tables (users, posts, comments): the search box, the
// filter dropdowns and table styles. The page/search state is in
// useTableSearch.js.

const SELECT =
  'rounded-lg border border-gray-300 bg-white py-1.5 pr-8 pl-3 text-sm text-gray-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500';

/** A labelled dropdown. Extra props (value, onChange, disabled, ...) go to the <select>. */
export function Select({ label, className = '', children, ...props }) {
  return (
    <select aria-label={label} className={`${SELECT} ${className}`} {...props}>
      {children}
    </select>
  );
}

/** The search input above an admin table */
export function SearchBox({ value, onChange, label, placeholder }) {
  return (
    <div className="relative flex-1">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        maxLength={100}
        className="block w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      />
    </div>
  );
}

/** "No ... match these filters." / "No ... yet." as a full-width table row */
export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-gray-500">
        {children}
      </td>
    </tr>
  );
}

export const TABLE_WRAP = 'overflow-x-auto rounded-xl bg-white ring-1 ring-gray-200';
export const TABLE = 'min-w-full divide-y divide-gray-200 text-left';
export const THEAD = 'bg-gray-50 text-xs font-medium tracking-wide text-gray-500 uppercase';
