import express from 'express';

const app = express();
app.use(express.json());

app.get('/api/saude', (req, res) => {
  res.json({ ok: true, app: 'Fichy' });
});

export default app;
