import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { SessaoProvider } from '../src/hooks/useSessao.jsx';

const ana = { id: 1, nome: 'Ana', email: 'ana@exemplo.com', papel: 'aluno' };
let respostas;

const responder = (status, corpo) =>
  new Response(corpo ? JSON.stringify(corpo) : null, { status });

// API falsa: cada teste diz o que cada rota responde.
beforeEach(() => {
  respostas = {
    '/api/auth/eu': () => responder(401, { erro: 'Entre na sua conta.' }),
    '/api/treinos/resumo': () => responder(200, { aberto: null, ultimos: [] }),
    '/api/fichas': () => responder(200, { fichas: [] }),
  };
  vi.stubGlobal('fetch', vi.fn(async (rota) => respostas[rota]()));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function abrir(rota = '/') {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <SessaoProvider>
        <App />
      </SessaoProvider>
    </MemoryRouter>
  );
  return userEvent.setup();
}

const enviados = (rota) => fetch.mock.calls.filter(([r]) => r === rota);

test('quem não entrou vai para a tela Entrar', async () => {
  abrir('/');
  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeTruthy();
});

test('entra e depois sai da conta', async () => {
  respostas['/api/auth/login'] = () => responder(200, { usuario: ana });
  respostas['/api/auth/logout'] = () => responder(204);
  const pessoa = abrir('/entrar');

  await pessoa.type(await screen.findByLabelText('Seu e-mail'), 'ana@exemplo.com');
  await pessoa.type(screen.getByLabelText('Sua senha'), 'senha-da-ana');
  await pessoa.click(screen.getByRole('button', { name: 'Entrar' }));

  expect(await screen.findByRole('heading', { name: 'Olá, Ana' })).toBeTruthy();
  expect(JSON.parse(enviados('/api/auth/login')[0][1].body)).toEqual({
    email: 'ana@exemplo.com',
    senha: 'senha-da-ana',
  });

  await pessoa.click(screen.getByRole('link', { name: 'Perfil' }));
  await pessoa.click(screen.getByRole('button', { name: 'Sair da conta' }));
  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeTruthy();
});

test('mostra o erro da API e mantém o e-mail digitado', async () => {
  respostas['/api/auth/login'] = () => responder(401, { erro: 'E-mail ou senha incorretos.' });
  const pessoa = abrir('/entrar');

  await pessoa.type(await screen.findByLabelText('Seu e-mail'), 'ana@exemplo.com');
  await pessoa.type(screen.getByLabelText('Sua senha'), 'errada');
  await pessoa.click(screen.getByRole('button', { name: 'Entrar' }));

  expect(await screen.findByText('E-mail ou senha incorretos.')).toBeTruthy();
  expect(screen.getByLabelText('Seu e-mail').value).toBe('ana@exemplo.com');
});

test('cria a conta e já entra', async () => {
  respostas['/api/auth/cadastro'] = () => responder(201, { usuario: ana });
  const pessoa = abrir('/entrar');

  await pessoa.click(await screen.findByRole('link', { name: 'Criar minha conta' }));
  await pessoa.type(screen.getByLabelText('Seu nome'), 'Ana');
  await pessoa.type(screen.getByLabelText('Seu e-mail'), 'ana@exemplo.com');
  await pessoa.type(screen.getByLabelText('Crie uma senha'), 'senha-da-ana');
  await pessoa.click(screen.getByRole('button', { name: 'Criar minha conta' }));

  expect(await screen.findByRole('heading', { name: 'Olá, Ana' })).toBeTruthy();
});

test('senha curta avisa sem chamar a API', async () => {
  const pessoa = abrir('/criar-conta');

  await pessoa.type(await screen.findByLabelText('Seu nome'), 'Ana');
  await pessoa.type(screen.getByLabelText('Seu e-mail'), 'ana@exemplo.com');
  await pessoa.type(screen.getByLabelText('Crie uma senha'), '123');
  await pessoa.click(screen.getByRole('button', { name: 'Criar minha conta' }));

  expect(await screen.findByText(/pelo menos 8 letras ou números\.$/, { selector: '.aviso-erro' })).toBeTruthy();
  expect(enviados('/api/auth/cadastro')).toHaveLength(0);
});

test('"Mostrar senha" mostra o que foi digitado', async () => {
  const pessoa = abrir('/entrar');
  const senha = await screen.findByLabelText('Sua senha');

  expect(senha.type).toBe('password');
  await pessoa.click(screen.getByLabelText('Mostrar senha'));
  expect(senha.type).toBe('text');
});

test('servidor desligado oferece tentar de novo', async () => {
  respostas['/api/auth/eu'] = () => responder(500);
  const pessoa = abrir('/');

  await screen.findByRole('heading', { name: 'Sem conexão' });
  respostas['/api/auth/eu'] = () => responder(200, { usuario: ana });
  await pessoa.click(screen.getByRole('button', { name: 'Tentar de novo' }));

  expect(await screen.findByRole('heading', { name: 'Olá, Ana' })).toBeTruthy();
});
