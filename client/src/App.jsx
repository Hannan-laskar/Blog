import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/health`)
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
