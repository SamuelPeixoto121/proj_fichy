import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { criarApp } from '../src/app.js';

process.env.JWT_SECRET = 'segredo-somente-para-os-testes-1234567890';

function usuariosFalsos() {
  const lista = [];
  return {
    lista,
    async findOne({ where }) {
      return lista.find((u) => u.email === where.email) ?? null;
    },
    async findByPk(id) {
      return lista.find((u) => u.id === id) ?? null;
    },
    async create(dados) {
      const usuario = { id: lista.length + 1, papel: 'aluno', letraMaior: false, cor: 'amarelo', ...dados };
      usuario.update = async (novos) => Object.assign(usuario, novos);
      lista.push(usuario);
      return usuario;
    },
  };
}

const maria = { nome: 'Maria', email: 'maria@exemplo.com', senha: 'senha-segura-1' };

describe('cadastro e login', () => {
  let usuarios;
  let app;

  beforeEach(() => {
    usuarios = usuariosFalsos();
    app = criarApp({ usuarios });
  });

  const cadastrar = (dados = maria) => request(app).post('/api/auth/cadastro').send(dados);

  it('cria a conta sem guardar nem devolver a senha', async () => {
    const resposta = await cadastrar();

    expect(resposta.status).toBe(201);
    expect(resposta.body.usuario).toEqual({ id: 1, nome: 'Maria', email: maria.email, papel: 'aluno', letraMaior: false, cor: 'amarelo' });
    expect(usuarios.lista[0].senhaHash).not.toContain(maria.senha);
    expect(resposta.headers['set-cookie'][0]).toContain('HttpOnly');
  });

  it('recusa e-mail repetido', async () => {
    await cadastrar();
    const resposta = await cadastrar({ ...maria, email: 'MARIA@exemplo.com' });

    expect(resposta.status).toBe(409);
  });

  it('recusa senha curta', async () => {
    const resposta = await cadastrar({ ...maria, senha: '123' });

    expect(resposta.status).toBe(400);
  });

  it('entra, lembra quem está logado e sai', async () => {
    await cadastrar();
    const navegador = request.agent(app);

    await navegador.post('/api/auth/login').send(maria).expect(200);
    const eu = await navegador.get('/api/auth/eu');
    await navegador.post('/api/auth/logout').expect(204);
    const depois = await navegador.get('/api/auth/eu');

    expect(eu.body.usuario.email).toBe(maria.email);
    expect(depois.status).toBe(401);
  });

  it('guarda o tamanho da letra e não deixa mudar mais nada', async () => {
    await request(app).patch('/api/auth/eu').send({ letraMaior: true }).expect(401);

    const navegador = request.agent(app);
    await navegador.post('/api/auth/cadastro').send(maria);
    await navegador.patch('/api/auth/eu').send({ letraMaior: true, papel: 'personal' }).expect(200);
    const eu = await navegador.get('/api/auth/eu');
    expect(eu.body.usuario).toMatchObject({ letraMaior: true, papel: 'aluno' });

    await navegador.patch('/api/auth/eu').send({ letraMaior: 'sim' }).expect(400);
  });

  it('guarda a cor sem mexer na letra e só aceita as cores da lista', async () => {
    const navegador = request.agent(app);
    await navegador.post('/api/auth/cadastro').send(maria);
    await navegador.patch('/api/auth/eu').send({ letraMaior: true }).expect(200);
    await navegador.patch('/api/auth/eu').send({ cor: 'azul' }).expect(200);

    for (const errado of [{ cor: 'roxo' }, { cor: ['verde'] }, { cor: null }, { letraMaior: false, cor: 'roxo' }, {}]) {
      await navegador.patch('/api/auth/eu').send(errado).expect(400);
    }
    const eu = await navegador.get('/api/auth/eu');
    expect(eu.body.usuario).toMatchObject({ letraMaior: true, cor: 'azul' });
  });

  it('dá a mesma resposta para senha errada e e-mail desconhecido', async () => {
    await cadastrar();
    const errada = await request(app).post('/api/auth/login').send({ ...maria, senha: 'outra-senha' });
    const desconhecido = await request(app).post('/api/auth/login').send({ ...maria, email: 'x@exemplo.com' });

    expect(errada.status).toBe(401);
    expect(desconhecido.body).toEqual(errada.body);
  });

  it('bloqueia depois de 5 senhas erradas', async () => {
    await cadastrar();
    const tentar = () => request(app).post('/api/auth/login').send({ ...maria, senha: 'errada-errada' });

    for (let i = 0; i < 5; i += 1) await tentar().expect(401);

    await tentar().expect(429);
  });
});
