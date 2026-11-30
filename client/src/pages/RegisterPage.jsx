import { Link } from 'react-router-dom';

// Placeholder. The registration form arrives in 2.15.
function RegisterPage() {
  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-3xl">Create an account</h1>
      <p className="mt-2 text-gray-600">The registration form arrives in subtask 2.15.</p>
      <p className="mt-6 text-sm text-gray-600">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
