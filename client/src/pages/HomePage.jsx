import { useEffect, useState } from 'react';
import { api } from '../api/axios.js';

// Placeholder. The post feed replaces this in Phase 3.
function HomePage() {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setStatus(res.data.status))
      .catch(() => setStatus('unreachable'));
  }, []);

  return (
    <section>
      <h1 className="text-3xl">Latest posts</h1>
      <p className="mt-2 text-gray-600">Posts will appear here in Phase 3.</p>
      <p className="mt-6 text-sm text-gray-500">
        API status:{' '}
        <span className={status === 'ok' ? 'text-green-700' : 'text-red-700'}>{status}</span>
      </p>
    </section>
  );
}

export default HomePage;
