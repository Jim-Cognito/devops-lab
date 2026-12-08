import express from 'express';
import os from 'node:os';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.get('/', (_req, res) => {
  res.json({ message: 'Hello from DevOps Lab!' });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'healthy' });
});

app.get('/info', (_req, res) => {
  res.json({
    hostname: os.hostname(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`API listening on port ${port}`);
});