/**
 * An error for the whole form (not one field), shown above the fields.
 * Renders nothing without a message.
 *
 * @example <FormError message={errors.root?.server?.message} />
 */
function FormError({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
    >
      {message}
    </div>
  );
}

export default FormError;
