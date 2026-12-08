import { useId, useState } from 'react';
import { getErrorMessage, getFieldErrors } from '../../api/axios.js';
import Button from '../../components/ui/Button.jsx';

export const MAX_COMMENT_LENGTH = 1000;
// Show the character count once the comment gets close to the limit
const SHOW_COUNT_FROM = MAX_COMMENT_LENGTH - 200;

/**
 * Textarea and submit button, for a new comment or editing one.
 *
 * `onSubmit(content)` gets the trimmed text and may throw: the error is shown
 * under the textarea. When it succeeds a new comment's form is cleared; an
 * edit form is closed by its parent.
 *
 * @example <CommentForm onSubmit={(content) => addComment.mutateAsync(content)} />
 * @example <CommentForm initialValue={c.content} submitLabel="Save" onCancel={stopEditing} />
 */
function CommentForm({
  onSubmit,
  initialValue = '',
  submitLabel = 'Post comment',
  label = 'Add a comment',
  onCancel,
  autoFocus = false,
  placeholder = 'Share your thoughts…',
}) {
  const id = useId();
  const [content, setContent] = useState(initialValue);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const trimmed = content.trim();
  const tooLong = trimmed.length > MAX_COMMENT_LENGTH;
  const unchanged = trimmed === initialValue.trim();
  const shownError = tooLong ? `Comment must be at most ${MAX_COMMENT_LENGTH} characters` : error;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!trimmed || tooLong || submitting) return;
    // Saving an edit without changes: nothing to send
    if (initialValue && unchanged) return onCancel?.();

    setSubmitting(true);
    setError('');
    try {
      await onSubmit(trimmed);
      if (!initialValue) setContent('');
    } catch (err) {
      setError(getFieldErrors(err).content ?? getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    // Ctrl/Cmd+Enter posts, Escape cancels an edit
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit(e);
    else if (e.key === 'Escape' && onCancel && !submitting) onCancel();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor={`${id}-content`} className="sr-only">
        {label}
      </label>
      <textarea
        id={`${id}-content`}
        rows={3}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          if (error) setError('');
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        // Focus the edit box when it opens, like most comment UIs
        autoFocus={autoFocus}
        readOnly={submitting}
        aria-invalid={shownError ? true : undefined}
        aria-describedby={shownError ? `${id}-error` : undefined}
        className={`block w-full resize-y rounded-lg border bg-white px-3 py-2 text-gray-900 shadow-xs placeholder:text-gray-400 focus:ring-2 focus:outline-none disabled:bg-gray-100 ${
          shownError
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200'
        }`}
      />

      <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
        <div className="text-sm">
          {shownError && (
            <p id={`${id}-error`} role="alert" className="text-red-600">
              {shownError}
            </p>
          )}
          {trimmed.length >= SHOW_COUNT_FROM && (
            <p className={tooLong ? 'text-red-600' : 'text-gray-500'}>
              {trimmed.length}/{MAX_COMMENT_LENGTH}
            </p>
          )}
        </div>

        <div className="ml-auto flex gap-2">
          {onCancel && (
            <Button variant="secondary" size="sm" disabled={submitting} onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm" loading={submitting} disabled={!trimmed || tooLong}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}

export default CommentForm;
