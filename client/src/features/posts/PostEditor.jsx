import { useEffect, useId, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage, getFieldErrors } from '../../api/axios.js';
import { useCategories } from './hooks.js';
import { postSchema, toFormValues } from './schemas.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import TagInput from '../../components/ui/TagInput.jsx';
import MarkdownRenderer from '../../components/MarkdownRenderer.jsx';
import FormError from '../../components/ui/FormError.jsx';
import ImageUpload from '../../components/ui/ImageUpload.jsx';

const FIELD =
  'block w-full rounded-lg border bg-white px-3 py-2 text-gray-900 shadow-xs focus:ring-2 focus:outline-none disabled:bg-gray-100';
const fieldBorder = (hasError) =>
  hasError
    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
    : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-red-600">
      {message}
    </p>
  );
}

/**
 * The form for writing or editing a post.
 *
 * Save Draft and Publish both validate the form, then call
 * `onSubmit({ title, coverImage, category, tags, content, status })` with
 * clean values (trimmed; category null when none). onSubmit should return a
 * promise that rejects on failure, e.g. mutateAsync: the API's field errors
 * then appear on the matching fields and anything else above the form.
 *
 * @param {{ initialValues?: object, onSubmit: (data: object) => Promise<unknown>,
 *   isSubmitting?: boolean, onDirtyChange?: (dirty: boolean) => void }} props
 *   initialValues: a post from the API when editing; leave out for a new post
 *   onDirtyChange: told whether the form differs from initialValues
 */
function PostEditor({ initialValues, onSubmit, isSubmitting = false, onDirtyChange }) {
  const ids = useId();
  const [tab, setTab] = useState('write');
  // Which button was pressed, so only that one shows a spinner
  const [pendingStatus, setPendingStatus] = useState(null);
  // A cover image still uploading: saving now would lose it
  const [uploading, setUploading] = useState(false);
  const { data: categories = [], isPending: categoriesLoading } = useCategories();
  const wasPublished = initialValues?.status === 'published';

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting: formSubmitting },
  } = useForm({
    resolver: zodResolver(postSchema),
    defaultValues: toFormValues(initialValues),
  });
  const busy = isSubmitting || formSubmitting;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  // Buttons are type="button", so pressing Enter in a field never submits
  // without the writer choosing draft or publish
  const submitAs = (status) =>
    handleSubmit(onValid(status), (invalid) => {
      // The textarea is hidden in Preview: show it so its error can be seen
      if (invalid.content) setTab('write');
    });

  const onValid = (status) => async (data) => {
    setPendingStatus(status);
    try {
      await onSubmit({ ...data, status });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      const known = Object.keys(fieldErrors).filter((f) => f in postSchema.shape);
      if (known.length > 0) {
        known.forEach((field) => setError(field, { message: fieldErrors[field] }));
      } else {
        setError('root.server', { message: getErrorMessage(err) });
      }
    } finally {
      setPendingStatus(null);
    }
  };

  const content = useWatch({ control, name: 'content' });
  const tabClass = (name) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${
      tab === name ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
    }`;

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-6">
      <FormError message={errors.root?.server?.message} />

      <Input
        label="Title"
        placeholder="A clear, catchy title"
        error={errors.title?.message}
        {...register('title')}
      />

      <Controller
        name="coverImage"
        control={control}
        render={({ field }) => (
          <ImageUpload
            label="Cover image"
            hint="Optional. JPEG, PNG or WebP, up to 2 MB."
            value={field.value}
            onChange={field.onChange}
            error={errors.coverImage?.message}
            disabled={busy}
            onUploadingChange={setUploading}
          />
        )}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${ids}-category`}
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Category
          </label>
          {/* Re-mounted when the categories arrive, so the saved choice is applied once its <option> exists */}
          <select
            key={categories.length}
            id={`${ids}-category`}
            disabled={categoriesLoading}
            aria-invalid={errors.category ? true : undefined}
            aria-describedby={errors.category ? `${ids}-category-error` : undefined}
            className={`${FIELD} ${fieldBorder(errors.category)}`}
            {...register('category')}
          >
            <option value="">{categoriesLoading ? 'Loading…' : 'No category'}</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <FieldError id={`${ids}-category-error`} message={errors.category?.message} />
        </div>

        <Controller
          name="tags"
          control={control}
          render={({ field, fieldState }) => (
            <TagInput label="Tags" error={fieldState.error?.message} {...field} />
          )}
        />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor={`${ids}-content`} className="text-sm font-medium text-gray-700">
            Content
          </label>
          <div
            role="tablist"
            aria-label="Editor mode"
            className="flex gap-1 rounded-lg bg-gray-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'write'}
              onClick={() => setTab('write')}
              className={tabClass('write')}
            >
              Write
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'preview'}
              onClick={() => setTab('preview')}
              className={tabClass('preview')}
            >
              Preview
            </button>
          </div>
        </div>

        {/* Hidden rather than removed in preview, so the text and cursor stay put */}
        <textarea
          id={`${ids}-content`}
          rows={18}
          hidden={tab !== 'write'}
          placeholder="Write your post in Markdown: # Heading, **bold**, - list, [link](https://…)"
          aria-invalid={errors.content ? true : undefined}
          aria-describedby={`${ids}-content-help`}
          className={`${FIELD} ${fieldBorder(errors.content)} font-mono text-sm leading-relaxed`}
          {...register('content')}
        />
        {tab === 'preview' && (
          <div className="min-h-[26rem] rounded-lg border border-gray-300 bg-white px-6 py-4">
            {content?.trim() ? (
              <MarkdownRenderer content={content} />
            ) : (
              <p className="text-gray-500">Nothing to preview yet.</p>
            )}
          </div>
        )}
        <p
          id={`${ids}-content-help`}
          className={`mt-1 text-sm ${errors.content ? 'text-red-600' : 'text-gray-500'}`}
        >
          {errors.content?.message ?? 'Markdown is supported. At least 50 characters.'}
        </p>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-end">
        {uploading && (
          <p className="text-sm text-gray-500 sm:mr-auto">Waiting for the image to upload…</p>
        )}
        <Button
          variant="secondary"
          onClick={submitAs('draft')}
          disabled={busy || uploading}
          loading={pendingStatus === 'draft'}
        >
          {wasPublished ? 'Unpublish' : 'Save Draft'}
        </Button>
        <Button
          onClick={submitAs('published')}
          disabled={busy || uploading}
          loading={pendingStatus === 'published'}
        >
          {wasPublished ? 'Update' : 'Publish'}
        </Button>
      </div>
    </form>
  );
}

export default PostEditor;
