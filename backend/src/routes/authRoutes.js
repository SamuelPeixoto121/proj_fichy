import { Router } from 'express';
import { criarAuthController } from '../controllers/authController.js';
import { exigirLogin } from '../middlewares/exigirLogin.js';
import { limiteTentativas } from '../middlewares/limiteTentativas.js';

export function criarAuthRoutes(Usuario) {
  const router = Router();
  const controller = criarAuthController(Usuario);

  const limiteCadastro = limiteTentativas({ maximo: 10, minutos: 60, chave: (req) => req.ip });
  const limiteLogin = limiteTentativas({
    maximo: 5,
    minutos: 15,
    chave: (req) => `${req.ip}|${String(req.body?.email).trim().toLowerCase()}`,
  });

  router.post('/cadastro', limiteCadastro, controller.cadastrar);
  router.post('/login', limiteLogin, controller.entrar);
  router.post('/logout', controller.sair);
  router.get('/eu', exigirLogin, controller.eu);
  router.patch('/eu', exigirLogin, controller.mudarPreferencias);

  return router;
}
