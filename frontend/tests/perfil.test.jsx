import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { SessaoProvider } from '../src/hooks/useSessao.jsx';

const responder = (status, corpo) => new Response(corpo ? JSON.stringify(corpo) : null, { status });
let ana;
let respostas;

beforeEach(() => {
  ana = { id: 1, nome: 'Ana', email: 'ana@exemplo.com', papel: 'aluno', letraMaior: false, cor: 'amarelo' };
  respostas = {
    'GET /api/auth/eu': () => responder(200, { usuario: ana }),
    'PATCH /api/auth/eu': (corpo) => {
      ana = { ...ana, ...corpo };
      return responder(200, { usuario: ana });
    },
    'POST /api/auth/logout': () => responder(204),
  };
  vi.stubGlobal('fetch', vi.fn(async (rota, { method, body }) =>
    respostas[`${method} ${rota}`](body && JSON.parse(body))));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function abrir(rota = '/perfil') {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <SessaoProvider>
        <App />
      </SessaoProvider>
    </MemoryRouter>
  );
  return userEvent.setup();
}

const letraMaior = () => document.documentElement.classList.contains('letra-maior');
const corDoApp = () => document.documentElement.dataset.cor;
const marcada = (nome) => screen.getByRole('button', { name: nome }).getAttribute('aria-pressed') === 'true';

test('aumenta a letra, lembra ao abrir de novo e volta ao normal ao sair', async () => {
  let pessoa = abrir();
  await pessoa.click(await screen.findByRole('link', { name: 'Tamanho da letra normal' }));
  await pessoa.click(screen.getByRole('button', { name: 'Maior' }));
  expect(letraMaior()).toBe(true);
  expect(marcada('Maior')).toBe(true);
  expect(ana.letraMaior).toBe(true);

  cleanup();
  pessoa = abrir();
  await screen.findByRole('link', { name: 'Tamanho da letra maior' });
  expect(letraMaior()).toBe(true);

  await pessoa.click(screen.getByRole('button', { name: 'Sair da conta' }));
  await screen.findByRole('heading', { name: 'Entrar' });
  expect(letraMaior()).toBe(false);
});

test('muda a cor, lembra ao abrir de novo e volta ao amarelo ao sair', async () => {
  let pessoa = abrir();
  await pessoa.click(await screen.findByRole('link', { name: 'Cor do app amarelo' }));
  await pessoa.click(screen.getByRole('button', { name: 'azul' }));
  expect(corDoApp()).toBe('azul');
  expect(marcada('azul')).toBe(true);
  expect(marcada('amarelo')).toBe(false);
  expect(ana).toMatchObject({ cor: 'azul', letraMaior: false });

  await pessoa.click(screen.getByRole('link', { name: 'Voltar' }));
  expect(screen.getByRole('link', { name: 'Cor do app azul' })).toBeTruthy();

  cleanup();
  pessoa = abrir();
  await screen.findByRole('link', { name: 'Cor do app azul' });
  expect(corDoApp()).toBe('azul');

  await pessoa.click(screen.getByRole('button', { name: 'Sair da conta' }));
  await screen.findByRole('heading', { name: 'Entrar' });
  expect(corDoApp()).toBe('amarelo');
});

test('se não conseguir salvar a cor, avisa e volta para a de antes', async () => {
  respostas['PATCH /api/auth/eu'] = () => responder(500, { erro: 'Erro interno do servidor.' });
  const pessoa = abrir('/perfil/cor');
  await pessoa.click(await screen.findByRole('button', { name: 'verde' }));

  expect(await screen.findByText('Erro interno do servidor.')).toBeTruthy();
  expect(corDoApp()).toBe('amarelo');
  expect(marcada('amarelo')).toBe(true);
});

test('se não conseguir salvar, avisa e volta para a letra de antes', async () => {
  respostas['PATCH /api/auth/eu'] = () => responder(500, { erro: 'Erro interno do servidor.' });
  const pessoa = abrir('/perfil/letra');
  await pessoa.click(await screen.findByRole('button', { name: 'Maior' }));

  expect(await screen.findByText('Erro interno do servidor.')).toBeTruthy();
  expect(letraMaior()).toBe(false);
  expect(marcada('Normal')).toBe(true);
});

test('endereço de configuração que não existe volta para o Perfil', async () => {
  abrir('/perfil/toString');
  expect(await screen.findByRole('heading', { name: 'Configurações' })).toBeTruthy();
});
