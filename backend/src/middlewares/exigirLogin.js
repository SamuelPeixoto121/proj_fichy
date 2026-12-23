import jwt from 'jsonwebtoken';

export function exigirLogin(req, res, next) {
  try {
    const dados = jwt.verify(req.cookies?.token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    req.usuarioId = Number(dados.sub);
    next();
  } catch {
    res.status(401).json({ erro: 'Entre na sua conta para continuar.' });
  }
}
