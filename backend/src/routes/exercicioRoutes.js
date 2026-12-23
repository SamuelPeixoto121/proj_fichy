import { Router } from 'express';
import { criarExercicioController } from '../controllers/exercicioController.js';
import { exigirLogin } from '../middlewares/exigirLogin.js';

export function criarExercicioRoutes(Exercicio) {
  const router = Router();
  const controller = criarExercicioController(Exercicio);

  router.get('/', exigirLogin, controller.listar);

  return router;
}
