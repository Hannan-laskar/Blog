import { useEffect, useState } from 'react';
import { api } from './api/axios.js';
import Button from './components/ui/Button.jsx';
import Input from './components/ui/Input.jsx';
import Spinner from './components/ui/Spinner.jsx';

// Temporary component showcase (subtask 2.12). Replaced by the layout in 2.13.
function App() {
  const [status, setStatus] = useState('checking...');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setStatus(res.data.status))
      .catch(() => setStatus('unreachable'));
  }, []);

  const fakeSave = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 2000);
  };

  return (
    <main className="container space-y-10 py-12">
      <header>
        <h1 className="text-4xl">MERN Blog</h1>
        <p className="mt-2 text-gray-600">API status: {status}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl">Buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Loading</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button variant="secondary" loading={saving} onClick={fakeSave}>
            {saving ? 'Saving...' : 'Click me (2s load)'}
          </Button>
        </div>
      </section>

      <section className="max-w-sm space-y-4">
        <h2 className="text-xl">Inputs</h2>
        <Input label="Name" placeholder="Jane Doe" />
        <Input label="Email" type="email" defaultValue="not-an-email" error="Email is invalid" />
        <Input label="Password" type="password" hint="At least 8 characters" />
        <Input label="Disabled" disabled defaultValue="Can't edit me" />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl">Spinners</h2>
        <div className="flex items-center gap-6 text-brand-600">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </div>
      </section>
    </main>
  );
}

export default App;
