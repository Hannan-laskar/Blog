import { Link } from 'react-router-dom';

// Placeholder. The login form arrives in 2.16.
function LoginPage() {
  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-3xl">Log in</h1>
      <p className="mt-2 text-gray-600">The login form arrives in subtask 2.16.</p>
      <p className="mt-6 text-sm text-gray-600">
        No account yet? <Link to="/register">Sign up</Link>
      </p>
    </section>
  );
}

export default LoginPage;
