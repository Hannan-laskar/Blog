import { Link, useLocation } from 'react-router-dom';

function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className="py-16 text-center">
      <p className="text-6xl font-bold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl">Page not found</h1>
      <p className="mt-2 text-gray-600">
        Nothing lives at <code className="rounded bg-gray-100 px-1.5 py-0.5">{pathname}</code>.
      </p>
      <Link to="/" className="mt-6 inline-block font-medium">
        ← Back to home
      </Link>
    </section>
  );
}

export default NotFoundPage;
