import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { SessaoProvider } from '../src/hooks/useSessao.jsx';

const ana = { id: 1, nome: 'Ana', email: 'ana@exemplo.com', papel: 'aluno' };
const exercicios = [
  { id: 1, nome: 'Supino reto', grupoMuscular: 'Peito', instrucoes: 'Empurre a barra para cima.' },
  { id: 2, nome: 'Leg press', grupoMuscular: 'Pernas', instrucoes: 'Empurre a plataforma.' },
];
const treinoA = {
  id: 7,
  nome: 'Treino A',
  itens: [{ exercicioId: 1, nome: 'Supino reto', grupoMuscular: 'Peito', instrucoes: 'Empurre a barra para cima.', series: 3, repeticoes: 12 }],
};
let respostas;

const responder = (status, corpo) =>
  new Response(corpo ? JSON.stringify(corpo) : null, { status });

beforeEach(() => {
  respostas = {
    'GET /api/auth/eu': () => responder(200, { usuario: ana }),
    'GET /api/exercicios': () => responder(200, { exercicios }),
    'GET /api/fichas': () => responder(200, { fichas: [treinoA] }),
    'GET /api/fichas/7': () => responder(200, { ficha: treinoA }),
  };
  vi.stubGlobal('fetch', vi.fn(async (rota, { method }) => respostas[`${method} ${rota}`]()));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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

const enviados = (metodo) => fetch.mock.calls.filter(([, opcoes]) => opcoes.method === metodo);

test('cria uma ficha escolhendo exercícios e ajustando as séries', async () => {
  respostas['GET /api/fichas'] = () => responder(200, { fichas: [] });
  respostas['POST /api/fichas'] = () => responder(201, { id: 7 });
  const pessoa = abrir('/fichas');

  await pessoa.click(await screen.findByRole('link', { name: 'Criar nova ficha' }));
  await pessoa.type(await screen.findByLabelText('Nome da ficha'), 'Treino A');
  await pessoa.click(screen.getByRole('button', { name: 'Adicionar exercícios' }));
  await pessoa.click(await screen.findByRole('button', { name: 'Adicionar Supino reto' }));
  await pessoa.click(screen.getByRole('button', { name: 'Pernas' }));
  await pessoa.click(screen.getByRole('button', { name: 'Adicionar Leg press' }));
  await pessoa.click(screen.getByRole('button', { name: 'Pronto, 2 exercícios' }));

  expect((await screen.findByLabelText('Nome da ficha')).value).toBe('Treino A');
  expect(screen.queryByRole('group', { name: 'Séries de Supino reto' })).toBeNull();
  await pessoa.click(screen.getByRole('button', { name: 'Supino reto' }));
  expect(screen.getByRole('heading', { name: 'Como segurar' })).toBeTruthy();
  expect(screen.getByRole('img', { name: /Supino reto/ })).toBeTruthy();
  const series = screen.getByRole('group', { name: 'Séries de Supino reto' });
  await pessoa.click(within(series).getByRole('button', { name: 'Aumentar séries' }));
  await pessoa.click(screen.getByRole('button', { name: 'Salvar ficha' }));

  expect(await screen.findByRole('heading', { name: 'Minhas fichas' })).toBeTruthy();
  expect(JSON.parse(enviados('POST')[0][1].body)).toEqual({
    nome: 'Treino A',
    itens: [
      { exercicioId: 1, series: 4, repeticoes: 12 },
      { exercicioId: 2, series: 3, repeticoes: 12 },
    ],
  });
});

test('ficha sem exercícios avisa sem chamar a API', async () => {
  const pessoa = abrir('/fichas/nova');

  await pessoa.type(await screen.findByLabelText('Nome da ficha'), 'Treino B');
  await pessoa.click(screen.getByRole('button', { name: 'Salvar ficha' }));

  expect(await screen.findByText('Adicione pelo menos um exercício.')).toBeTruthy();
  expect(enviados('POST')).toHaveLength(0);
});

test('edita uma ficha que já existe', async () => {
  respostas['PUT /api/fichas/7'] = () => responder(200, { id: 7 });
  const pessoa = abrir('/fichas');

  expect(await screen.findByText('Peito, 1 exercício')).toBeTruthy();
  await pessoa.click(screen.getByRole('link', { name: 'Editar Treino A' }));
  const nome = await screen.findByLabelText('Nome da ficha');
  await pessoa.clear(nome);
  await pessoa.type(nome, 'Treino novo');
  await pessoa.click(screen.getByRole('button', { name: 'Salvar ficha' }));

  await screen.findByRole('heading', { name: 'Minhas fichas' });
  expect(JSON.parse(enviados('PUT')[0][1].body).nome).toBe('Treino novo');
});

test('apagar pede confirmação', async () => {
  respostas['DELETE /api/fichas/7'] = () => responder(204);
  const pessoa = abrir('/fichas/7');

  await pessoa.click(await screen.findByRole('button', { name: 'Apagar ficha' }));
  expect(screen.getByRole('heading', { name: 'Apagar Treino A?' })).toBeTruthy();
  expect(enviados('DELETE')).toHaveLength(0);

  await pessoa.click(screen.getByRole('button', { name: 'Sim, apagar' }));
  await screen.findByRole('heading', { name: 'Minhas fichas' });
  expect(enviados('DELETE')).toHaveLength(1);
});

test('voltar com mudanças pergunta antes de perder', async () => {
  const pessoa = abrir('/fichas/7');

  await pessoa.click(await screen.findByRole('button', { name: 'Supino reto' }));
  await pessoa.click(screen.getByRole('button', { name: 'Tirar Supino reto da ficha' }));
  await pessoa.click(screen.getByRole('button', { name: 'Voltar' }));
  await pessoa.click(screen.getByRole('button', { name: 'Continuar na ficha' }));
  expect(screen.queryByText('Supino reto')).toBeNull();

  await pessoa.click(screen.getByRole('button', { name: 'Voltar' }));
  await pessoa.click(screen.getByRole('button', { name: 'Sair sem salvar' }));
  expect(await screen.findByRole('heading', { name: 'Minhas fichas' })).toBeTruthy();
});

test('muda a ordem dos exercícios e salva', async () => {
  // O jsdom não desenha a tela: aqui cada linha da lista ganha uma posição de mentira.
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function posicao() {
    const linha = this.closest('li');
    const top = linha ? [...linha.parentElement.children].indexOf(linha) * 100 : 0;
    return { top, bottom: top + 100, left: 0, right: 300, width: 300, height: linha ? 100 : 1000, x: 0, y: top };
  });
  const legPress = { exercicioId: 2, nome: 'Leg press', grupoMuscular: 'Pernas', series: 3, repeticoes: 10 };
  respostas['GET /api/fichas/7'] = () =>
    responder(200, { ficha: { ...treinoA, itens: [...treinoA.itens, legPress] } });
  respostas['PUT /api/fichas/7'] = () => responder(200, { id: 7 });
  const pessoa = abrir('/fichas/7');
  const esperar = () => new Promise((pronto) => { setTimeout(pronto, 50); });

  (await screen.findByRole('button', { name: 'Supino reto' })).focus();
  for (const tecla of ['[Space]', '[ArrowDown]', '[Space]']) {
    await pessoa.keyboard(tecla);
    await esperar();
  }
  await pessoa.click(screen.getByRole('button', { name: 'Salvar ficha' }));
  await screen.findByRole('heading', { name: 'Minhas fichas' });

  const { itens } = JSON.parse(enviados('PUT')[0][1].body);
  expect(itens).toEqual([
    { exercicioId: 2, series: 3, repeticoes: 10 },
    { exercicioId: 1, series: 3, repeticoes: 12 },
  ]);
});
