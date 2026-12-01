import { getErrorMessage } from '../../api/axios.js';
import Button from './Button.jsx';

const VARIANTS = {
  // In place of a whole page
  page: 'mx-auto max-w-md py-16 text-center',
  // In place of a list, inside a page
  box: 'rounded-lg border border-red-200 bg-red-50 p-6 text-center',
  // A smaller section, such as comments
  inline: 'mt-6 text-center',
};

/**
 * "Couldn't load <what>: <reason>" with a Try again button, for a request
 * that failed.
 *
 * @example <ErrorState what="posts" error={error} onRetry={refetch} variant="box" />
 */
function ErrorState({ what, error, onRetry, variant = 'page' }) {
  return (
    <div role="alert" className={VARIANTS[variant]}>
      <p className="text-red-800">
        Couldn&apos;t load {what}: {getErrorMessage(error)}
      </p>
      <Button
        variant="secondary"
        size={variant === 'inline' ? 'sm' : 'md'}
        className={variant === 'inline' ? 'mt-3' : 'mt-4'}
        onClick={() => onRetry()}
      >
        Try again
      </Button>
    </div>
  );
}

export default ErrorState;
