import { Router } from 'express';
import { criarFichaController } from '../controllers/fichaController.js';
import { exigirLogin } from '../middlewares/exigirLogin.js';

export function criarFichaRoutes(modelos) {
  const router = Router();
  const controller = criarFichaController(modelos);

  router.use(exigirLogin);
  router.get('/', controller.listar);
  router.post('/', controller.criar);
  router.get('/:id', controller.abrir);
  router.put('/:id', controller.editar);
  router.delete('/:id', controller.apagar);

  return router;
}
