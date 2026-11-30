import { Link } from 'react-router-dom';
import RegisterForm from '../features/auth/RegisterForm.jsx';

function RegisterPage() {
  return (
    <section className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
        <h1 className="text-2xl">Create an account</h1>
        <p className="mt-1 mb-6 text-sm text-gray-600">Start writing and sharing your posts.</p>
        <RegisterForm />
      </div>
      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
