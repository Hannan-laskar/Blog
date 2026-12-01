import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { getErrorMessage, getFieldErrors } from '../../api/axios.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useChangePassword } from './hooks.js';
import { changePasswordSchema } from './schemas.js';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

/** Current password, new password and confirmation. */
function ChangePasswordForm() {
  const changePassword = useChangePassword();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(changePasswordSchema), defaultValues: EMPTY });

  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      // Don't leave passwords sitting in the form
      reset(EMPTY);
      toast.success('Password changed');
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (err.response?.status === 401) {
        // Wrong current password: the user is still logged in
        setError('currentPassword', { message: getErrorMessage(err) }, { shouldFocus: true });
      } else if (Object.keys(fieldErrors).length > 0) {
        Object.entries(fieldErrors).forEach(([field, message]) => setError(field, { message }));
      } else {
        // 429 rate limited, network error, ...
        setError('root.server', { message: getErrorMessage(err) });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {errors.root?.server && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
        >
          {errors.root.server.message}
        </div>
      )}

      <Input
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <Input
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="8-72 characters"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <Input
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting}>
          Change password
        </Button>
      </div>
    </form>
  );
}

export default ChangePasswordForm;
