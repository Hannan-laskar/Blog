// Button looks, shared by <Button> and links styled as buttons
// (<Link className={buttonClass('secondary', 'sm')}>Edit</Link>)

export const BUTTON_VARIANTS = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-700 hover:text-white focus-visible:outline-brand-600',
  secondary:
    'bg-white text-gray-900 ring-1 ring-gray-300 ring-inset hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-gray-400',
  danger: 'bg-red-600 text-white hover:bg-red-700 hover:text-white focus-visible:outline-red-600',
};

export const BUTTON_SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

export const buttonClass = (variant = 'primary', size = 'md') =>
  `inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`;
