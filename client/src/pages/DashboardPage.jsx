import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

// Placeholder. The real dashboard (my posts, drafts) arrives in Phase 3.
function DashboardPage() {
  const { user } = useAuth();

  return (
    <section>
      <h1 className="text-3xl">Dashboard</h1>
      <p className="mt-2 text-gray-600">
        Hi {user.name}! Your posts and drafts will appear here in Phase 3.
      </p>
      <p className="mt-6 text-sm text-gray-500">
        Only logged-in users can see this page. <Link to="/">Back to home</Link>
      </p>
    </section>
  );
}

export default DashboardPage;
