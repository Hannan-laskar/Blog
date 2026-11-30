const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
};

// "Jane Doe" -> "JD", "jane" -> "J"
const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

/**
 * User picture, or their initials on a coloured circle when there's none.
 * Decorative: the user's name is always shown next to it, so alt is empty.
 */
function Avatar({ user, size = 'sm', className = '' }) {
  const base = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${SIZES[size]} ${className}`;

  if (user?.avatar) {
    return <img src={user.avatar} alt="" className={`${base} object-cover`} />;
  }
  return (
    <span aria-hidden="true" className={`${base} bg-brand-100 font-semibold text-brand-700`}>
      {initials(user?.name) || '?'}
    </span>
  );
}

export default Avatar;
