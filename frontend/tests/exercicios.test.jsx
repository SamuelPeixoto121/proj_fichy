import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { SessaoProvider } from '../src/hooks/useSessao.jsx';

const ana = { id: 1, nome: 'Ana', email: 'ana@exemplo.com', papel: 'aluno' };
const exercicios = [
  { id: 1, nome: 'Supino reto', grupoMuscular: 'Peito', instrucoes: 'Empurre a barra para cima.' },
  { id: 2, nome: 'Leg press', grupoMuscular: 'Pernas', instrucoes: 'Empurre a plataforma.' },
];
let respostas;

const responder = (status, corpo) => new Response(JSON.stringify(corpo), { status });

beforeEach(() => {
  respostas = {
    '/api/auth/eu': () => responder(200, { usuario: ana }),
    '/api/treinos/resumo': () => responder(200, { aberto: null, ultimos: [] }),
    '/api/fichas': () => responder(200, { fichas: [] }),
    '/api/exercicios': () => responder(200, { exercicios }),
  };
  vi.stubGlobal('fetch', vi.fn(async (rota) => respostas[rota]()));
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

test('abre pelo início e filtra por parte do corpo', async () => {
  const pessoa = abrir('/');

  await pessoa.click(await screen.findByRole('link', { name: 'Ver exercícios' }));
  expect(await screen.findByRole('heading', { name: 'Supino reto' })).toBeTruthy();
  expect(screen.queryByText('Leg press')).toBeNull();

  await pessoa.click(screen.getByRole('button', { name: 'Pernas' }));
  expect(screen.getByRole('heading', { name: 'Leg press' })).toBeTruthy();
  expect(screen.queryByText('Supino reto')).toBeNull();
  expect(screen.getByRole('button', { name: 'Pernas' }).getAttribute('aria-pressed')).toBe('true');
});

test('se a busca falhar, dá para tentar de novo', async () => {
  respostas['/api/exercicios'] = () => responder(500, { erro: 'Algo deu errado.' });
  const pessoa = abrir('/exercicios');

  expect(await screen.findByText('Algo deu errado.')).toBeTruthy();
  respostas['/api/exercicios'] = () => responder(200, { exercicios });
  await pessoa.click(screen.getByRole('button', { name: 'Tentar de novo' }));

  expect(await screen.findByRole('heading', { name: 'Supino reto' })).toBeTruthy();
});

test('login vencido volta para a tela Entrar', async () => {
  respostas['/api/exercicios'] = () => responder(401, { erro: 'Entre na sua conta para continuar.' });
  abrir('/exercicios');

  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeTruthy();
});
