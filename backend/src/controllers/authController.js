import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { CORES } from '../models/index.js';

const CUSTO = 12;
const DIAS_LOGADO = 7;

// Usado quando o e-mail não existe, para o login demorar o mesmo tempo.
const HASH_FALSO = bcrypt.hashSync('senha-que-ninguem-usa', CUSTO);

const dadosPublicos = (u) => ({
  id: u.id,
  nome: u.nome,
  email: u.email,
  papel: u.papel,
  letraMaior: Boolean(u.letraMaior),
  cor: u.cor,
});

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

function opcoesDoCookie() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}

function criarSessao(res, usuario) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(usuario.id),
    expiresIn: `${DIAS_LOGADO}d`,
    algorithm: 'HS256',
  });

  res.cookie('token', token, {
    ...opcoesDoCookie(),
    maxAge: DIAS_LOGADO * 24 * 60 * 60 * 1000,
  });
}

export function criarAuthController(Usuario) {
  return {
    async cadastrar(req, res) {
      const nome = texto(req.body?.nome);
      const email = texto(req.body?.email).toLowerCase();
      const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';
      const jaExiste = () =>
        res.status(409).json({ erro: 'Já existe uma conta com esse e-mail.' });

      if (nome.length < 2 || nome.length > 100) {
        return res.status(400).json({ erro: 'Escreva seu nome.' });
      }
      if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ erro: 'Escreva um e-mail válido.' });
      }
      // O bcrypt só considera os primeiros 72 bytes da senha.
      if (senha.length < 8 || Buffer.byteLength(senha) > 72) {
        return res.status(400).json({ erro: 'A senha precisa ter de 8 a 72 caracteres.' });
      }

      if (await Usuario.findOne({ where: { email } })) return jaExiste();

      try {
        const senhaHash = await bcrypt.hash(senha, CUSTO);
        const usuario = await Usuario.create({ nome, email, senhaHash });

        criarSessao(res, usuario);
        res.status(201).json({ usuario: dadosPublicos(usuario) });
      } catch (erro) {
        if (erro.name === 'SequelizeUniqueConstraintError') return jaExiste();
        throw erro;
      }
    },

    async entrar(req, res) {
      const email = texto(req.body?.email).toLowerCase();
      const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';

      if (!email || !senha) {
        return res.status(400).json({ erro: 'Escreva o e-mail e a senha.' });
      }

      const usuario = await Usuario.findOne({ where: { email } });
      const confere = await bcrypt.compare(senha, usuario?.senhaHash ?? HASH_FALSO);

      if (!usuario || !confere) {
        return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
      }

      criarSessao(res, usuario);
      res.json({ usuario: dadosPublicos(usuario) });
    },

    sair(req, res) {
      res.clearCookie('token', opcoesDoCookie());
      res.status(204).end();
    },

    async eu(req, res) {
      const usuario = await Usuario.findByPk(req.usuarioId);

      if (!usuario) {
        return res.status(401).json({ erro: 'Conta não encontrada.' });
      }
      res.json({ usuario: dadosPublicos(usuario) });
    },

    // Preferências do Perfil. Só aceita o que está escrito aqui: nome, e-mail e papel não mudam por esta rota.
    async mudarPreferencias(req, res) {
      const { letraMaior, cor } = req.body ?? {};
      const novas = {};

      if (letraMaior !== undefined) {
        if (typeof letraMaior !== 'boolean') {
          return res.status(400).json({ erro: 'Escolha o tamanho da letra.' });
        }
        novas.letraMaior = letraMaior;
      }
      if (cor !== undefined) {
        if (!CORES.includes(cor)) {
          return res.status(400).json({ erro: 'Escolha uma das cores da lista.' });
        }
        novas.cor = cor;
      }
      if (Object.keys(novas).length === 0) {
        return res.status(400).json({ erro: 'Escolha a cor ou o tamanho da letra.' });
      }

      const usuario = await Usuario.findByPk(req.usuarioId);
      if (!usuario) return res.status(401).json({ erro: 'Conta não encontrada.' });

      await usuario.update(novas);
      res.json({ usuario: dadosPublicos(usuario) });
    },
  };
}
