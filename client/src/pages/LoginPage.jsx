import { Link, useLocation } from 'react-router-dom';
import LoginForm from '../features/auth/LoginForm.jsx';

function LoginPage() {
  // Passed on to the sign-up link so "return to where I was" survives the switch
  const { state } = useLocation();

  return (
    <section className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
        <h1 className="text-2xl">Log in</h1>
        <p className="mt-1 mb-6 text-sm text-gray-600">Welcome back! Log in to keep writing.</p>
        <LoginForm />
      </div>
      <p className="mt-6 text-center text-sm text-gray-600">
        No account yet?{' '}
        <Link to="/register" state={state}>
          Sign up
        </Link>
      </p>
    </section>
  );
}

export default LoginPage;
