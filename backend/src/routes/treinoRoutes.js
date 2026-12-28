import { Router } from 'express';
import { criarTreinoController } from '../controllers/treinoController.js';
import { exigirLogin } from '../middlewares/exigirLogin.js';

export function criarTreinoRoutes(modelos) {
  const router = Router();
  const controller = criarTreinoController(modelos);

  router.use(exigirLogin);
  router.get('/', controller.listar);
  router.get('/resumo', controller.resumo);
  router.post('/', controller.comecar);
  router.get('/:id', controller.abrir);
  router.put('/:id/series/:exercicioId/:numero', controller.salvarSerie);
  router.delete('/:id/series/:exercicioId/:numero', controller.desfazerSerie);
  router.patch('/:id/finalizar', controller.finalizar);

  return router;
}
