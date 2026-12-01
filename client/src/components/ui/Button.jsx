import Spinner from './Spinner.jsx';
import { buttonClass } from './buttonStyles.js';

/**
 * Button with variants and a loading state.
 * While `loading`, it's disabled and shows a spinner, so a form can't be
 * submitted twice.
 *
 * @example <Button type="submit" loading={isSubmitting}>Log in</Button>
 */
function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      // Default to "button" so it doesn't submit a form by accident
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${buttonClass(variant, size)} ${className}`}
      {...props}
    >
      {loading && <Spinner size="sm" label="Please wait" />}
      {children}
    </button>
  );
}

export default Button;
