const SIZES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10',
};

/**
 * Loading indicator. Inherits the text colour, so it matches its surroundings.
 *
 * @example <Spinner size="lg" label="Loading posts" />
 */
function Spinner({ size = 'md', label = 'Loading', className = '' }) {
  return (
    <span role="status" className={`inline-flex ${className}`}>
      <svg
        className={`animate-spin ${SIZES[size]}`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
      {/* Read by screen readers, hidden visually */}
      <span className="sr-only">{label}</span>
    </span>
  );
}

export default Spinner;
