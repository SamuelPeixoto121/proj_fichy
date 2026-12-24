import express from 'express';
import cookieParser from 'cookie-parser';
import { Exercicio, Ficha, FichaExercicio, SerieFeita, Treino, Usuario, sequelize } from './models/index.js';
import { criarAuthRoutes } from './routes/authRoutes.js';
import { criarExercicioRoutes } from './routes/exercicioRoutes.js';
import { criarFichaRoutes } from './routes/fichaRoutes.js';
import { criarTreinoRoutes } from './routes/treinoRoutes.js';
import { buscarCargasAnteriores } from './services/cargasAnteriores.js';
import { cabecalhosDeSeguranca } from './middlewares/seguranca.js';
import { rotaNaoEncontrada, tratarErros } from './middlewares/erros.js';

const modelosDaFicha = {
  Ficha,
  FichaExercicio,
  Exercicio,
  transacao: (fazer) => sequelize.transaction(fazer),
};

const modelosDoTreino = {
  Treino,
  SerieFeita,
  Ficha,
  FichaExercicio,
  cargasAnteriores: buscarCargasAnteriores(SerieFeita),
};

// Os testes passam models falsos, para não mexer no banco de verdade.
export function criarApp({
  usuarios = Usuario,
  exercicios = Exercicio,
  fichas = modelosDaFicha,
  treinos = modelosDoTreino,
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use('/api', cabecalhosDeSeguranca);
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.get('/api/saude', (req, res) => {
    res.json({ ok: true, app: 'Fichy' });
  });

  app.use('/api/auth', criarAuthRoutes(usuarios));
  app.use('/api/exercicios', criarExercicioRoutes(exercicios));
  app.use('/api/fichas', criarFichaRoutes(fichas));
  app.use('/api/treinos', criarTreinoRoutes(treinos));

  app.use(rotaNaoEncontrada);
  app.use(tratarErros);

  return app;
}

export default criarApp();
