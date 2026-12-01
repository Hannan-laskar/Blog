import { useId, useRef, useState } from 'react';

// "  #React " -> "react"
const normalize = (text) => text.trim().replace(/^#+/, '').trim().toLowerCase();

/**
 * Tags as removable chips. Type a tag and press Enter or comma to add it;
 * click × or press Backspace in the empty box to remove one. Tags are
 * trimmed and lowercased, duplicates are ignored, and at most `max` are kept.
 *
 * Controlled: pass `value` (string[]) and `onChange(tags)`. With React Hook
 * Form use a Controller:
 *
 * @example
 * <Controller name="tags" control={control} render={({ field, fieldState }) => (
 *   <TagInput label="Tags" error={fieldState.error?.message} {...field} />
 * )} />
 */
function TagInput({
  value = [],
  onChange,
  onBlur,
  label,
  error,
  hint,
  id,
  name,
  ref,
  max = 5,
  maxLength = 30,
  placeholder = 'Add a tag…',
  disabled = false,
  className = '',
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const messageId = `${inputId}-message`;
  const [text, setText] = useState('');
  // Why the last attempt to add a tag didn't work; cleared when typing again
  const [notice, setNotice] = useState('');
  const inputRef = useRef(null);
  const full = value.length >= max;

  // Adds every tag in `parts` that fits; returns false if any didn't
  const addTags = (parts) => {
    const next = [...value];
    let problem = '';
    for (const part of parts) {
      const tag = normalize(part);
      if (!tag || next.includes(tag)) continue;
      if (tag.length > maxLength) problem = `Tags can be at most ${maxLength} characters`;
      else if (next.length >= max) problem = `You can add up to ${max} tags`;
      else next.push(tag);
    }
    if (next.length !== value.length) onChange(next);
    setNotice(problem);
    return !problem;
  };

  const removeTag = (tag) => {
    onChange(value.filter((t) => t !== tag));
    setNotice('');
    inputRef.current?.focus();
  };

  const handleChange = (e) => {
    const raw = e.target.value;
    // A comma (typed or pasted, e.g. "react, node, ") adds what's before it
    if (raw.includes(',')) {
      const parts = raw.split(',');
      const rest = parts.pop();
      addTags(parts);
      // "react, " leaves " ": drop the space so the box is really empty
      setText(rest.trimStart());
    } else {
      setText(raw);
      setNotice('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Never submit the surrounding form from here
      e.preventDefault();
      if (addTags([text])) setText('');
    } else if (e.key === 'Backspace' && text === '' && value.length > 0) {
      e.preventDefault();
      onChange(value.slice(0, -1));
      setNotice('');
    }
  };

  // Keep what was typed when leaving the field, e.g. clicking Save
  const handleBlur = (e) => {
    if (text.trim() && addTags([text])) setText('');
    onBlur?.(e);
  };

  const message = error || notice || hint || `${value.length}/${max} tags`;
  const isProblem = Boolean(error || notice);

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      {/* Clicking anywhere in the box focuses the text field */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 shadow-xs focus-within:ring-2 ${
          disabled ? 'cursor-not-allowed bg-gray-100' : 'cursor-text'
        } ${
          isProblem
            ? 'border-red-500 focus-within:ring-red-200'
            : 'border-gray-300 focus-within:border-brand-500 focus-within:ring-brand-200'
        }`}
      >
        <ul className="contents" aria-label="Selected tags">
          {value.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pr-1 pl-2.5 text-sm text-brand-700"
            >
              {tag}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeTag(tag);
                }}
                disabled={disabled}
                aria-label={`Remove tag ${tag}`}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full text-brand-500 hover:bg-brand-100 hover:text-brand-700"
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
        <input
          ref={(node) => {
            inputRef.current = node;
            // Let React Hook Form focus this field when it has an error
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          id={inputId}
          name={name}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder={full ? '' : placeholder}
          aria-invalid={isProblem || undefined}
          aria-describedby={messageId}
          autoComplete="off"
          className="min-w-24 flex-1 border-0 bg-transparent px-1 py-0.5 text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
      </div>
      <p
        id={messageId}
        aria-live="polite"
        className={`mt-1 text-sm ${isProblem ? 'text-red-600' : 'text-gray-500'}`}
      >
        {message}
      </p>
    </div>
  );
}

export default TagInput;
