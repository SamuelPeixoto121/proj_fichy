import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { SessaoProvider } from '../src/hooks/useSessao.jsx';
import { escreverDia, proximaFicha, treinosDaSemana } from '../src/utils/treino.js';

const ana = { id: 1, nome: 'Ana', email: 'ana@exemplo.com', papel: 'aluno' };
const item = (exercicioId, nome, extra) => ({
  exercicioId, nome, instrucoes: 'Texto.', series: 2, repeticoes: 12, feitas: [], anteriores: [], ...extra,
});
let respostas;
let treino;

const responder = (status, corpo) =>
  new Response(corpo ? JSON.stringify(corpo) : null, { status });

beforeEach(() => {
  localStorage.clear();
  treino = {
    id: 9,
    nome: 'Treino A',
    iniciadoEm: '2026-12-23T10:00:00Z',
    finalizadoEm: null,
    itens: [
      item(1, 'Supino reto', { anteriores: [{ numero: 1, cargaKg: 27.5, repeticoes: 10 }] }),
      item(2, 'Leg press', { series: 1 }),
    ],
  };
  respostas = {
    'GET /api/auth/eu': () => responder(200, { usuario: ana }),
    'GET /api/treinos/9': () => responder(200, { treino }),
    'GET /api/treinos/resumo': () => responder(200, { aberto: { id: 9, nome: 'Treino A' }, ultimos: [] }),
    'GET /api/fichas': () => responder(200, { fichas: [] }),
    'PATCH /api/treinos/9/finalizar': () => {
      treino = { ...treino, finalizadoEm: '2026-12-23T10:48:00Z' };
      return responder(200, { guardado: true });
    },
  };
  // Salvar e desfazer mudam o treino de mentira, como a API faria.
  vi.stubGlobal('fetch', vi.fn(async (rota, { method, body }) => {
    const [, exercicioId, numero] = rota.match(/series\/(\d+)\/(\d+)/) ?? [];
    if (!exercicioId) return respostas[`${method} ${rota}`]();
    if (respostas.series) return respostas.series();

    treino = {
      ...treino,
      itens: treino.itens.map((i) => {
        if (i.exercicioId !== Number(exercicioId)) return i;
        const outras = i.feitas.filter((f) => f.numero !== Number(numero));
        return { ...i, feitas: body ? [...outras, { numero: Number(numero), ...JSON.parse(body) }] : outras };
      }),
    };
    return responder(204);
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function abrir(rota) {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <SessaoProvider>
        <App />
      </SessaoProvider>
    </MemoryRouter>
  );
  return userEvent.setup();
}

const feito = () => screen.getByRole('button', { name: 'Feito' });

test('faz o treino inteiro, do início ao resumo', async () => {
  const pessoa = abrir('/');
  await pessoa.click(await screen.findByRole('link', { name: 'Continuar treino' }));

  expect(await screen.findByRole('heading', { name: 'Supino reto' })).toBeTruthy();
  expect(screen.getByLabelText('Carga (kg)').value).toBe('27,5');
  expect(screen.getByText('Último treino: 27,5 kg × 10')).toBeTruthy();

  await pessoa.click(screen.getByRole('button', { name: 'Aumentar carga' }));
  await pessoa.click(feito());
  expect(screen.getByText('Série 2 de 2')).toBeTruthy();
  expect(screen.getByLabelText('Carga (kg)').value).toBe('28,5');

  await pessoa.click(feito());
  expect(screen.getByRole('heading', { name: 'Leg press' })).toBeTruthy();
  await pessoa.click(feito());
  expect(screen.getByRole('heading', { name: 'Tudo feito!' })).toBeTruthy();

  await pessoa.click(screen.getByRole('button', { name: 'Terminar treino' }));
  expect(await screen.findByRole('heading', { name: 'Treino concluído!' })).toBeTruthy();
  expect(screen.getByText('Treino A, 48 minutos')).toBeTruthy();
  expect(screen.getByText('2 séries, 28,5 kg')).toBeTruthy();
});

test('digita a carga com vírgula', async () => {
  const pessoa = abrir('/treino/9');
  const carga = await screen.findByLabelText('Carga (kg)');

  await pessoa.clear(carga);
  await pessoa.type(carga, '32,5');
  await pessoa.click(feito());
  expect(screen.getByText(/Série 1 salva: 32,5 kg × 12/)).toBeTruthy();
});

test('desfazer volta para a série com os mesmos números', async () => {
  const pessoa = abrir('/treino/9');
  await screen.findByRole('heading', { name: 'Supino reto' });

  await pessoa.click(screen.getByRole('button', { name: 'Diminuir repetições' }));
  await pessoa.click(feito());
  await pessoa.click(screen.getByRole('button', { name: 'Desfazer' }));

  expect(screen.getByText('Série 1 de 2')).toBeTruthy();
  expect(screen.getByLabelText('Repetições').value).toBe('11');
  await vi.waitFor(() => expect(treino.itens[0].feitas).toEqual([]));
});

test('sem internet, guarda a série no celular e envia depois', async () => {
  respostas.series = () => Promise.reject(new TypeError('sem rede'));
  const pessoa = abrir('/treino/9');
  await screen.findByRole('heading', { name: 'Supino reto' });
  await pessoa.click(feito());

  expect(await screen.findByText(/guardadas no celular/)).toBeTruthy();
  expect(screen.getByText('Série 2 de 2')).toBeTruthy();

  // Fecha e abre o app: a série continua lá, mesmo sem ter chegado ao servidor.
  cleanup();
  abrir('/treino/9');
  expect(await screen.findByText('Série 2 de 2')).toBeTruthy();

  delete respostas.series;
  window.dispatchEvent(new Event('online'));
  await vi.waitFor(() => expect(treino.itens[0].feitas).toHaveLength(1));
  await vi.waitFor(() => expect(localStorage).toHaveLength(0));
});

test('troca de exercício e termina antes, com confirmação', async () => {
  const pessoa = abrir('/treino/9');
  await screen.findByRole('heading', { name: 'Supino reto' });

  await pessoa.click(screen.getByRole('button', { name: 'Exercícios' }));
  await pessoa.click(screen.getByRole('button', { name: /Leg press/ }));
  expect(await screen.findByText('Exercício 2 de 2')).toBeTruthy();
  await pessoa.click(feito());

  await pessoa.click(screen.getByRole('button', { name: 'Exercícios' }));
  await pessoa.click(screen.getByRole('button', { name: 'Terminar treino' }));
  expect(screen.getByText(/Ainda falta 1 exercício/)).toBeTruthy();
  await pessoa.click(screen.getByRole('button', { name: 'Terminar treino' }));
  expect(await screen.findByRole('heading', { name: 'Treino concluído!' })).toBeTruthy();
});

test('abre o guia do exercício durante o treino', async () => {
  const pessoa = abrir('/treino/9');
  await pessoa.click(await screen.findByRole('button', { name: 'Como fazer' }));
  expect(screen.getByRole('heading', { name: 'Passo a passo' })).toBeTruthy();
  await pessoa.click(screen.getByRole('button', { name: 'Voltar para o treino' }));
  expect(await screen.findByText('Série 1 de 2')).toBeTruthy();
});

describe('contas da tela inicial', () => {
  const quarta = new Date(2026, 11, 23, 9);
  const em = (dia, hora = 18) => ({ fichaId: 1, finalizadoEm: new Date(2026, 11, dia, hora).toISOString() });

  test('a semana começa na segunda', () => {
    expect(treinosDaSemana([em(22), em(21, 0), em(20, 23)], quarta)).toBe(2);
  });

  test('sugere a próxima ficha e volta para a primeira', () => {
    const fichas = [{ id: 1 }, { id: 2 }];
    expect(proximaFicha(fichas, []).id).toBe(1);
    expect(proximaFicha(fichas, [{ fichaId: 1 }]).id).toBe(2);
    expect(proximaFicha(fichas, [{ fichaId: 2 }]).id).toBe(1);
    expect(proximaFicha([], [])).toBeUndefined();
  });

  test('escreve o dia do último treino', () => {
    expect(escreverDia(em(23, 7).finalizadoEm, quarta)).toBe('hoje');
    expect(escreverDia(em(22).finalizadoEm, quarta)).toBe('ontem');
    expect(escreverDia(em(19).finalizadoEm, quarta)).toBe('sábado');
    expect(escreverDia(em(1).finalizadoEm, quarta)).toBe('1 de dezembro');
  });
});
