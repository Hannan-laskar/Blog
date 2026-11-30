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
    <main>
      <h1>MERN Blog</h1>
      <p>API status: {status}</p>
    </main>
  );
}

export default App;
