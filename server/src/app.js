import express from 'express';

// Builds the Express app without starting a server, so tests can import it
const app = express();

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

export default app;
