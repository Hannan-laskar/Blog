import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage, getFieldErrors } from '../../api/axios.js';
import { registerSchema } from './schemas.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { getRedirectPath } from '../../utils/redirect.js';

function RegisterForm() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  // Only runs when the Zod schema passes
  const onSubmit = async ({ name, email, password }) => {
    try {
      // confirmPassword is only for the form, so it isn't sent
      const user = await registerUser({ name, email, password });
      toast.success(`Welcome, ${user.name}!`);
      // Same destination GuestRoute uses once the user is set
      navigate(getRedirectPath(location.state), { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const fieldErrors = getFieldErrors(err);

      if (status === 409) {
        // Email taken: show it next to the email field
        setError('email', { message: getErrorMessage(err) }, { shouldFocus: true });
      } else if (Object.keys(fieldErrors).length > 0) {
        // Server validation errors (400): put each under its field
        Object.entries(fieldErrors).forEach(([field, message]) => setError(field, { message }));
      } else {
        toast.error(getErrorMessage(err));
      }
    }
  };

  return (
    // noValidate: let Zod show messages instead of the browser's popups
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Input label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="8-72 characters"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" loading={isSubmitting} className="w-full">
        {isSubmitting ? 'Creating account...' : 'Create account'}
      </Button>
    </form>
  );
}

export default RegisterForm;
