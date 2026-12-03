import { useId, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage, getFieldErrors } from '../../api/axios.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useUpdateProfile } from './hooks.js';
import { MAX_BIO_LENGTH, profileSchema, toProfileValues } from './schemas.js';
import FormError from '../../components/ui/FormError.jsx';
import ImageUpload from '../../components/ui/ImageUpload.jsx';

/** Name, bio and avatar of the logged-in user. */
function ProfileForm() {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const bioId = useId();
  // An avatar still uploading: saving now would lose it
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: toProfileValues(user),
  });

  const bio = useWatch({ control, name: 'bio' });

  const onSubmit = async (values) => {
    try {
      const updated = await updateProfile.mutateAsync(values);
      // The saved values become the new starting point, so the form is no
      // longer "dirty" and Save is disabled again
      reset(toProfileValues(updated));
      toast.success('Profile updated');
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      const known = Object.keys(fieldErrors).filter((f) => f in profileSchema.shape);
      if (known.length > 0) {
        known.forEach((field) => setError(field, { message: fieldErrors[field] }));
      } else {
        setError('root.server', { message: getErrorMessage(err) });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <FormError message={errors.root?.server?.message} />

      <Controller
        name="avatar"
        control={control}
        render={({ field }) => (
          <ImageUpload
            label="Avatar"
            shape="round"
            hint={
              field.value
                ? 'JPEG, PNG or WebP, up to 2 MB.'
                : 'No avatar: your initials are shown instead. JPEG, PNG or WebP, up to 2 MB.'
            }
            value={field.value}
            onChange={field.onChange}
            error={errors.avatar?.message}
            disabled={isSubmitting}
            onUploadingChange={setUploading}
          />
        )}
      />

      <Input
        label="Email"
        type="email"
        value={user.email}
        readOnly
        disabled
        hint="Your email can't be changed."
      />

      <Input label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />

      <div>
        <label htmlFor={bioId} className="mb-1 block text-sm font-medium text-gray-700">
          Bio
        </label>
        <textarea
          id={bioId}
          rows={4}
          placeholder="A sentence or two about you, shown on your profile and posts"
          aria-invalid={errors.bio ? true : undefined}
          aria-describedby={`${bioId}-message`}
          className={`block w-full resize-y rounded-lg border bg-white px-3 py-2 text-gray-900 shadow-xs placeholder:text-gray-400 focus:ring-2 focus:outline-none ${
            errors.bio
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200'
          }`}
          {...register('bio')}
        />
        <p
          id={`${bioId}-message`}
          className={`mt-1 flex justify-between gap-4 text-sm ${errors.bio ? 'text-red-600' : 'text-gray-500'}`}
        >
          <span>{errors.bio?.message}</span>
          <span>
            {bio.trim().length}/{MAX_BIO_LENGTH}
          </span>
        </p>
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty || uploading}>
          Save profile
        </Button>
      </div>
    </form>
  );
}

export default ProfileForm;
