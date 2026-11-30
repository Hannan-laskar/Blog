import { useId } from 'react';

/**
 * Labelled text input with an error message.
 *
 * Works with react-hook-form: spread register() into it. In React 19 `ref`
 * is a normal prop, so it reaches the <input> without forwardRef.
 *
 * @example <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
 */
function Input({ label, error, hint, id, className = '', ref, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  const messageId = `${inputId}-message`;
  const message = error || hint;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`block w-full rounded-lg border bg-white px-3 py-2 text-gray-900 shadow-xs placeholder:text-gray-400 focus:ring-2 focus:outline-none disabled:bg-gray-100 ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200'
        }`}
        {...props}
      />
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? 'text-red-600' : 'text-gray-500'}`}>
          {message}
        </p>
      )}
    </div>
  );
}

export default Input;
