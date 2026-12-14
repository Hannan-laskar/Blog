import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../../features/admin/hooks.js';
import { EmptyRow, TABLE, TABLE_WRAP, THEAD } from '../../features/admin/tableControls.jsx';
import { getErrorMessage, getFieldErrors } from '../../api/axios.js';
import Button from '../../components/ui/Button.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import FormError from '../../components/ui/FormError.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';

const MAX_DESCRIPTION = 200;

// The same limits as the API; it checks again (and checks the name is free)
const validate = ({ name, description }) => {
  const errors = {};
  if (name.length < 2 || name.length > 30) errors.name = 'Name must be 2-30 characters';
  if (description.length > MAX_DESCRIPTION) {
    errors.description = `Description must be at most ${MAX_DESCRIPTION} characters`;
  }
  return errors;
};

/**
 * Add or edit a category. Rendered inside the modal only while it's open, so
 * the fields start from `category` (or empty) each time.
 */
function CategoryForm({ category, onDone }) {
  const ids = useId();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [errors, setErrors] = useState({});
  const saving = createCategory.isPending || updateCategory.isPending;

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { name: name.trim(), description: description.trim() };
    const problems = validate(data);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    const handlers = {
      onSuccess: (saved) => {
        toast.success(category ? `Saved "${saved.name}"` : `Added "${saved.name}"`);
        onDone();
      },
      // A taken name (409) or another field error goes under its field;
      // anything else above the form
      onError: (err) => {
        const fieldErrors = getFieldErrors(err);
        setErrors(
          Object.keys(fieldErrors).length > 0 ? fieldErrors : { form: getErrorMessage(err) }
        );
      },
    };
    if (category) updateCategory.mutate({ id: category._id, data }, handlers);
    else createCategory.mutate(data, handlers);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
      <FormError message={errors.form} />
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        hint={category ? 'Renaming changes the category’s web address.' : undefined}
        maxLength={30}
        autoFocus
      />
      <div>
        <label
          htmlFor={`${ids}-description`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Description <span className="font-normal text-gray-500">(optional)</span>
        </label>
        <textarea
          id={`${ids}-description`}
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={`${ids}-description-message`}
          className={`block w-full resize-y rounded-lg border bg-white px-3 py-2 text-gray-900 shadow-xs focus:ring-2 focus:outline-none ${
            errors.description
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200'
          }`}
        />
        <p
          id={`${ids}-description-message`}
          className={`mt-1 flex justify-between gap-4 text-sm ${errors.description ? 'text-red-600' : 'text-gray-500'}`}
        >
          <span>{errors.description}</span>
          <span>
            {description.trim().length}/{MAX_DESCRIPTION}
          </span>
        </p>
      </div>
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {category ? 'Save' : 'Add category'}
        </Button>
      </div>
    </form>
  );
}

/** /admin/categories: add, rename and delete categories. */
function AdminCategories() {
  const { data: categories, isPending, isError, error, refetch } = useAdminCategories();
  const deleteCategory = useDeleteCategory();
  // { category } to edit, { category: null } to add, null when closed
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const handleDelete = () =>
    deleteCategory.mutate(toDelete._id, {
      onSuccess: ({ postsUncategorized }) => {
        toast.success(
          postsUncategorized > 0
            ? `Deleted "${toDelete.name}". ${postsUncategorized} ${postsUncategorized === 1 ? 'post now has' : 'posts now have'} no category.`
            : `Deleted "${toDelete.name}"`
        );
        setToDelete(null);
      },
      onError: (err) => {
        toast.error(getErrorMessage(err));
        setToDelete(null);
      },
    });

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl">Categories</h1>
        <Button onClick={() => setEditing({ category: null })}>
          <span aria-hidden="true">+</span> Add category
        </Button>
      </header>

      {isError ? (
        <ErrorState what="categories" error={error} onRetry={refetch} variant="box" />
      ) : (
        <div className={TABLE_WRAP} aria-busy={isPending || undefined}>
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th scope="col" className="py-3 pr-4 pl-4">
                  Name
                </th>
                <th scope="col" className="px-4 py-3">
                  Description
                </th>
                <th scope="col" className="px-4 py-3">
                  Posts
                </th>
                <th scope="col" className="py-3 pr-4 pl-4">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isPending ? (
                <EmptyRow colSpan={4}>Loading categories…</EmptyRow>
              ) : categories.length === 0 ? (
                <EmptyRow colSpan={4}>No categories yet. Add the first one.</EmptyRow>
              ) : (
                categories.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 pr-4 pl-4">
                      <Link
                        to={`/category/${c.slug}`}
                        className="font-medium text-gray-900 hover:text-brand-600"
                      >
                        {c.name}
                      </Link>
                      <p className="text-xs text-gray-500">/category/{c.slug}</p>
                    </td>
                    <td className="max-w-sm px-4 py-3 text-sm text-gray-600">
                      {c.description || <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 tabular-nums">{c.postCount}</td>
                    <td className="py-3 pr-4 pl-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Edit ${c.name}`}
                          onClick={() => setEditing({ category: c })}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          aria-label={`Delete ${c.name}`}
                          onClick={() => setToDelete(c)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        title={editing?.category ? `Edit "${editing.category.name}"` : 'Add a category'}
        onClose={() => setEditing(null)}
      >
        <CategoryForm category={editing?.category} onDone={() => setEditing(null)} />
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete "${toDelete?.name}"?`}
        message={
          toDelete?.postCount > 0
            ? `Its ${toDelete.postCount} published ${toDelete.postCount === 1 ? 'post' : 'posts'} (and any drafts) will be kept but have no category. Its page /category/${toDelete.slug} will stop working.`
            : `It has no published posts. Its page /category/${toDelete?.slug} will stop working.`
        }
        confirmLabel="Delete category"
        loading={deleteCategory.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}

export default AdminCategories;
