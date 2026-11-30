import { useEffect, useState } from 'react';
import { api } from './api/axios.js';

function App() {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setStatus(res.data.status))
      .catch(() => setStatus('unreachable'));
  }, []);

  return (
    <main className="container py-12">
      <h1 className="text-4xl">MERN Blog</h1>
      <p className="mt-4">
        API status:{' '}
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            status === 'ok' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {status}
        </span>
      </p>
      <button className="mt-6 rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">
        Tailwind works
      </button>
    </main>
  );
}

export default App;
