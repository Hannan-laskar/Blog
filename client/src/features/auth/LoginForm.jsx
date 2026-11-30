import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage, getFieldErrors } from '../../api/axios.js';
import { loginSchema } from './schemas.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';

/**
 * Where to go after logging in. ProtectedRoute (2.18) sends users here with
 * state.from = the page they tried to open. Only same-site paths are allowed,
 * so a crafted link can't redirect to another website.
 */
const getRedirectPath = (state) => {
  const from = state?.from;
  const path = typeof from === 'string' ? from : from && `${from.pathname}${from.search || ''}`;
  return path && path.startsWith('/') && !path.startsWith('//') ? path : '/';
};

function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (credentials) => {
    try {
      const user = await login(credentials);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(getRedirectPath(location.state), { replace: true });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length > 0) {
        Object.entries(fieldErrors).forEach(([field, message]) => setError(field, { message }));
      } else {
        // 401 wrong credentials, 403 banned, 429 rate limited, network error:
        // not about one field, so show it above the form
        setError('root.server', { message: getErrorMessage(err) });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {errors.root?.server && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
        >
          {errors.root.server.message}
        </div>
      )}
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
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" loading={isSubmitting} className="w-full">
        {isSubmitting ? 'Logging in...' : 'Log in'}
      </Button>
    </form>
  );
}

export default LoginForm;
