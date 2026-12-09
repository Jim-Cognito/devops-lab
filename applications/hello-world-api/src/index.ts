import express from 'express';
import os from 'node:os';

const app = express();
const port = Number(process.env.PORT ?? 3000);

let isReady = true;

app.get('/', (_req, res) => {
  res.json({ message: 'Hello from DevOps Lab!' });
});

app.get('/health/live', (_req, res) => {
  res.status(200).json({ status: 'alive' });
});

app.get('/health/ready', (_req, res) => {
  res.status(200).json({ status: 'ready' });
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