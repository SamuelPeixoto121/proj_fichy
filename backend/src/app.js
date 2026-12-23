import express from 'express';
import cookieParser from 'cookie-parser';
import { Usuario } from './models/index.js';
import { criarAuthRoutes } from './routes/authRoutes.js';
import { cabecalhosDeSeguranca } from './middlewares/seguranca.js';
import { rotaNaoEncontrada, tratarErros } from './middlewares/erros.js';

// Os testes passam um "Usuario" falso, para não mexer no banco de verdade.
export function criarApp({ usuarios = Usuario } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use('/api', cabecalhosDeSeguranca);
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.get('/api/saude', (req, res) => {
    res.json({ ok: true, app: 'Fichy' });
  });

  app.use('/api/auth', criarAuthRoutes(usuarios));

  app.use(rotaNaoEncontrada);
  app.use(tratarErros);

  return app;
}

export default criarApp();
