import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { criarApp } from '../src/app.js';

process.env.JWT_SECRET = 'segredo-somente-para-os-testes-1234567890';

const exercicios = [
  { id: 1, nome: 'Supino reto', grupoMuscular: 'Peito', instrucoes: 'Empurre a barra.' },
  { id: 2, nome: 'Leg press', grupoMuscular: 'Pernas', instrucoes: 'Empurre a plataforma.' },
];

// Imita o banco em memória, respeitando os filtros do "where".
function modelosFalsos() {
  const fichas = [];
  let itens = [];
  const combina = (registro, where) => Object.entries(where).every(([k, v]) => registro[k] === v);
  const montar = (ficha) => ({
    ...ficha,
    itens: itens
      .filter((i) => i.fichaId === ficha.id)
      .map((i) => ({ ...i, exercicio: exercicios.find((e) => e.id === i.exercicioId) })),
    update: async (dados) => Object.assign(ficha, dados),
  });

  return {
    transacao: (fazer) => fazer(),
    Exercicio: { count: async ({ where }) => exercicios.filter((e) => where.id.includes(e.id)).length },
    Ficha: {
      findAll: async ({ where }) => fichas.filter((f) => combina(f, where)).map(montar),
      findOne: async ({ where }) => fichas.filter((f) => combina(f, where)).map(montar)[0] ?? null,
      create: async (dados) => {
        const ficha = { id: fichas.length + 1, ativa: true, ...dados };
        fichas.push(ficha);
        return ficha;
      },
    },
    FichaExercicio: {
      bulkCreate: async (novos) => itens.push(...novos),
      destroy: async ({ where }) => { itens = itens.filter((i) => !combina(i, where)); },
    },
  };
}

const treinoA = { nome: ' Treino A ', itens: [{ exercicioId: 1, series: 3, repeticoes: 12 }] };

describe('fichas de treino', () => {
  let app;

  beforeEach(() => {
    app = criarApp({ usuarios: {}, exercicios: {}, fichas: modelosFalsos() });
  });

  const chamar = (pessoa, metodo, rota, corpo) => {
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: String(pessoa) });
    return request(app)[metodo](`/api/fichas${rota}`).set('Cookie', `token=${token}`).send(corpo);
  };

  it('exige login', async () => {
    await request(app).get('/api/fichas').expect(401);
    await request(app).post('/api/fichas').send(treinoA).expect(401);
  });

  it('cria e lista a ficha com os exercícios', async () => {
    await chamar(1, 'post', '', treinoA).expect(201);
    const resposta = await chamar(1, 'get', '');

    expect(resposta.body.fichas).toEqual([
      {
        id: 1,
        nome: 'Treino A',
        itens: [{
          exercicioId: 1,
          nome: 'Supino reto',
          grupoMuscular: 'Peito',
          instrucoes: 'Empurre a barra.',
          series: 3,
          repeticoes: 12,
        }],
      },
    ]);
  });

  it('edita o nome e os exercícios', async () => {
    await chamar(1, 'post', '', treinoA);
    await chamar(1, 'put', '/1', { nome: 'Pernas', itens: [{ exercicioId: 2, series: 4, repeticoes: 10 }] }).expect(200);
    const { body } = await chamar(1, 'get', '/1');

    expect(body.ficha.nome).toBe('Pernas');
    expect(body.ficha.itens).toHaveLength(1);
    expect(body.ficha.itens[0]).toMatchObject({ nome: 'Leg press', series: 4, repeticoes: 10 });
  });

  it('apaga a ficha', async () => {
    await chamar(1, 'post', '', treinoA);
    await chamar(1, 'delete', '/1').expect(204);

    await chamar(1, 'get', '/1').expect(404);
    expect((await chamar(1, 'get', '')).body.fichas).toEqual([]);
  });

  it('outra pessoa não vê, não edita e não apaga', async () => {
    await chamar(1, 'post', '', treinoA);

    expect((await chamar(2, 'get', '')).body.fichas).toEqual([]);
    await chamar(2, 'get', '/1').expect(404);
    await chamar(2, 'put', '/1', treinoA).expect(404);
    await chamar(2, 'delete', '/1').expect(404);
    await chamar(1, 'get', '/1').expect(200);
  });

  it.each([
    ['sem nome', { ...treinoA, nome: '  ' }],
    ['sem exercícios', { ...treinoA, itens: [] }],
    ['exercício que não existe', { ...treinoA, itens: [{ exercicioId: 99, series: 3, repeticoes: 12 }] }],
    ['exercício repetido', { ...treinoA, itens: [...treinoA.itens, ...treinoA.itens] }],
    ['séries fora do limite', { ...treinoA, itens: [{ exercicioId: 1, series: 0, repeticoes: 12 }] }],
  ])('recusa ficha %s', async (_, corpo) => {
    const resposta = await chamar(1, 'post', '', corpo);

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBeTruthy();
  });
});
