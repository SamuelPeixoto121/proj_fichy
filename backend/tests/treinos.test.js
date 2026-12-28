import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import { criarApp } from '../src/app.js';

process.env.JWT_SECRET = 'segredo-somente-para-os-testes-1234567890';

const supino = { id: 1, nome: 'Supino reto', instrucoes: 'Empurre a barra.' };
const treinoA = {
  id: 5,
  nome: 'Treino A',
  alunoId: 1,
  ativa: true,
  itens: [{ fichaId: 5, exercicioId: 1, exercicio: supino, series: 3, repeticoes: 12 }],
};

// Imita o banco em memória, respeitando os filtros do "where".
function modelosFalsos() {
  let treinos = [];
  let series = [];
  let proximoId = 1;
  const confere = (valor, filtro) => {
    if (filtro?.[Op.lt] !== undefined) return valor < filtro[Op.lt];
    if (filtro?.[Op.ne] !== undefined) return valor !== filtro[Op.ne];
    return valor === filtro;
  };
  const combina = (registro, where) => Object.entries(where).every(([k, v]) => confere(registro[k] ?? null, v));
  const montar = (treino) => ({
    ...treino,
    ficha: treinoA,
    series: series.filter((s) => s.treinoId === treino.id).map((s) => ({ ...s, exercicio: supino })),
    update: async (dados) => Object.assign(treino, dados),
    destroy: async () => { treinos = treinos.filter((t) => t !== treino); },
  });
  const achar = ({ where }) => treinos.filter((t) => combina(t, where)).map(montar);
  const mesma = (a, b) => ['treinoId', 'exercicioId', 'numero'].every((k) => a[k] === b[k]);

  return {
    Treino: {
      findOne: async (opcoes) => achar(opcoes)[0] ?? null,
      findAll: async (opcoes) => achar(opcoes).reverse().slice(0, opcoes.limit),
      create: async (dados) => {
        const treino = { id: proximoId, ...dados };
        proximoId += 1;
        treinos.push(treino);
        return treino;
      },
    },
    SerieFeita: {
      upsert: async (nova) => { series = [...series.filter((s) => !mesma(s, nova)), nova]; },
      destroy: async ({ where }) => { series = series.filter((s) => !combina(s, where)); },
      count: async ({ where }) => series.filter((s) => combina(s, where)).length,
    },
    Ficha: { findOne: async ({ where }) => (combina(treinoA, where) ? treinoA : null) },
    FichaExercicio: { count: async ({ where }) => treinoA.itens.filter((i) => combina(i, where)).length },
    cargasAnteriores: async () => [{ exercicioId: 1, numero: 1, cargaKg: '27.5', repeticoes: 10 }],
  };
}

describe('registro do treino', () => {
  let app;

  beforeEach(() => {
    app = criarApp({ usuarios: {}, exercicios: {}, fichas: {}, treinos: modelosFalsos() });
  });

  const chamar = (pessoa, metodo, rota, corpo) => {
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: String(pessoa) });
    return request(app)[metodo](`/api/treinos${rota}`).set('Cookie', `token=${token}`).send(corpo);
  };
  const comecar = () => chamar(1, 'post', '', { fichaId: 5 });
  const serie = { cargaKg: 30, repeticoes: 12 };

  it('exige login', async () => {
    await request(app).get('/api/treinos').expect(401);
    await request(app).get('/api/treinos/resumo').expect(401);
    await request(app).post('/api/treinos').send({ fichaId: 5 }).expect(401);
  });

  it('começa um treino e mostra a carga do treino anterior', async () => {
    const { body } = await comecar().expect(201);
    const { treino } = (await chamar(1, 'get', `/${body.id}`).expect(200)).body;

    expect(treino.nome).toBe('Treino A');
    expect(treino.itens[0]).toMatchObject({
      nome: 'Supino reto',
      series: 3,
      feitas: [],
      anteriores: [{ numero: 1, cargaKg: 27.5, repeticoes: 10 }],
    });
  });

  it('não começa outro com um em andamento, nem com ficha de outra pessoa', async () => {
    await chamar(2, 'post', '', { fichaId: 5 }).expect(404);
    await comecar().expect(201);
    await comecar().expect(409);
  });

  it('salva a série, sem duplicar se ela chegar duas vezes, e desfaz', async () => {
    await comecar();
    await chamar(1, 'put', '/1/series/1/1', serie).expect(204);
    await chamar(1, 'put', '/1/series/1/1', { ...serie, cargaKg: 32.5 }).expect(204);
    let { feitas } = (await chamar(1, 'get', '/1')).body.treino.itens[0];
    expect(feitas).toEqual([{ numero: 1, cargaKg: 32.5, repeticoes: 12 }]);

    await chamar(1, 'delete', '/1/series/1/1').expect(204);
    ({ feitas } = (await chamar(1, 'get', '/1')).body.treino.itens[0]);
    expect(feitas).toEqual([]);
  });

  it.each([
    ['carga negativa', '/1/series/1/1', { ...serie, cargaKg: -1 }],
    ['carga em texto', '/1/series/1/1', { ...serie, cargaKg: '30' }],
    ['zero repetições', '/1/series/1/1', { ...serie, repeticoes: 0 }],
    ['exercício fora da ficha', '/1/series/9/1', serie],
    ['série fora do limite', '/1/series/1/11', serie],
  ])('recusa %s', async (_, rota, corpo) => {
    await comecar();
    const resposta = await chamar(1, 'put', rota, corpo);
    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBeTruthy();
  });

  it('termina o treino e não aceita mais séries', async () => {
    await comecar();
    await chamar(1, 'put', '/1/series/1/1', serie);
    expect((await chamar(1, 'get', '/resumo')).body.aberto).toEqual({ id: 1, nome: 'Treino A' });

    expect((await chamar(1, 'patch', '/1/finalizar').expect(200)).body).toEqual({ guardado: true });
    await chamar(1, 'put', '/1/series/1/2', serie).expect(409);

    const { aberto, ultimos } = (await chamar(1, 'get', '/resumo')).body;
    expect(aberto).toBeNull();
    expect(ultimos).toHaveLength(1);
    expect(ultimos[0]).toMatchObject({ id: 1, fichaId: 5, nome: 'Treino A' });
  });

  it('treino sem nenhuma série não fica guardado', async () => {
    await comecar();
    expect((await chamar(1, 'patch', '/1/finalizar')).body).toEqual({ guardado: false });
    await chamar(1, 'get', '/1').expect(404);
  });

  it('lista os treinos terminados em partes, do mais novo para o mais antigo', async () => {
    for (let id = 1; id <= 21; id += 1) {
      await comecar();
      await chamar(1, 'put', `/${id}/series/1/1`, serie);
      await chamar(1, 'patch', `/${id}/finalizar`);
    }
    await comecar(); // o 22 fica em andamento e não aparece

    const primeira = (await chamar(1, 'get', '').expect(200)).body;
    expect(primeira.treinos.map((t) => t.id)).toEqual(Array.from({ length: 20 }, (_, i) => 21 - i));
    expect(primeira.treinos[0]).toEqual({
      id: 21, nome: 'Treino A', iniciadoEm: expect.any(String), finalizadoEm: expect.any(String),
    });
    expect(primeira.temMais).toBe(true);

    const segunda = (await chamar(1, 'get', '?antesDe=2')).body;
    expect(segunda.treinos.map((t) => t.id)).toEqual([1]);
    expect(segunda.temMais).toBe(false);

    await chamar(1, 'get', '?antesDe=abc').expect(400);
    expect((await chamar(2, 'get', '')).body).toEqual({ treinos: [], temMais: false });
  });

  it('outra pessoa não vê, não registra e não termina', async () => {
    await comecar();
    await chamar(2, 'get', '/1').expect(404);
    await chamar(2, 'put', '/1/series/1/1', serie).expect(404);
    await chamar(2, 'delete', '/1/series/1/1').expect(404);
    await chamar(2, 'patch', '/1/finalizar').expect(404);
    expect((await chamar(2, 'get', '/resumo')).body).toEqual({ aberto: null, ultimos: [] });
  });
});
