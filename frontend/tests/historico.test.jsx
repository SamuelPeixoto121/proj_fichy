import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { SessaoProvider } from '../src/hooks/useSessao.jsx';
import { descreverSeries, escreverData, separarPorMes } from '../src/utils/historico.js';

const ana = { id: 1, nome: 'Ana', email: 'ana@exemplo.com', papel: 'aluno' };
const responder = (status, corpo) => new Response(JSON.stringify(corpo), { status });
const em = (ano, mes, dia, minuto = 0) => new Date(ano, mes - 1, dia, 18, minuto).toISOString();
const feito = (id, nome, ano, mes, dia) =>
  ({ id, nome, iniciadoEm: em(ano, mes, dia), finalizadoEm: em(ano, mes, dia, 52) });
let respostas;

beforeEach(() => {
  respostas = {
    '/api/auth/eu': () => responder(200, { usuario: ana }),
    '/api/treinos': () => responder(200, { treinos: [feito(8, 'Treino C', 2020, 12, 26)], temMais: true }),
    '/api/treinos?antesDe=8': () => responder(200, { treinos: [feito(3, 'Treino A', 2020, 11, 28)], temMais: false }),
    '/api/treinos/3': () => responder(200, {
      treino: {
        ...feito(3, 'Treino A', 2020, 11, 28),
        itens: [
          { exercicioId: 1, nome: 'Leg press', feitas: [{ numero: 1, cargaKg: 80, repeticoes: 12 }, { numero: 2, cargaKg: 90, repeticoes: 10 }] },
          { exercicioId: 2, nome: 'Prancha', feitas: [] },
        ],
      },
    }),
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

test('mostra os mais antigos, abre um treino e volta com a lista inteira', async () => {
  const pessoa = abrir('/historico');
  expect(await screen.findByRole('heading', { name: 'Dezembro de 2020' })).toBeTruthy();
  expect(screen.getByText('Treino C, 52 minutos')).toBeTruthy();

  await pessoa.click(screen.getByRole('button', { name: 'Mostrar mais antigos' }));
  await pessoa.click(await screen.findByRole('link', { name: /Ver Sábado, 28\/11\/2020/ }));

  expect(await screen.findByRole('heading', { name: 'Sábado, 28/11/2020' })).toBeTruthy();
  expect(screen.getByText('80 kg × 12')).toBeTruthy();
  expect(screen.getByText('90 kg × 10')).toBeTruthy();
  expect(screen.queryByText('Prancha')).toBeNull();

  await pessoa.click(screen.getByRole('link', { name: 'Voltar' }));
  expect(screen.getByRole('heading', { name: 'Dezembro de 2020' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Novembro de 2020' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Mostrar mais antigos' })).toBeNull();
});

test('se os mais antigos não carregam, avisa e deixa tentar de novo', async () => {
  respostas['/api/treinos?antesDe=8'] = () => responder(500, { erro: 'Erro interno do servidor.' });
  const pessoa = abrir('/historico');
  await pessoa.click(await screen.findByRole('button', { name: 'Mostrar mais antigos' }));

  expect(await screen.findByText('Erro interno do servidor.')).toBeTruthy();
  expect(screen.getByText('Treino C, 52 minutos')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Mostrar mais antigos' }).disabled).toBe(false);
});

test('sem treinos, explica e leva ao início', async () => {
  respostas['/api/treinos'] = () => responder(200, { treinos: [], temMais: false });
  abrir('/historico');
  expect(await screen.findByText(/Nenhum treino ainda/)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Ir para o início' })).toBeTruthy();
});

test('escreve a data, com o ano só quando não é o atual', () => {
  const agora = new Date(2026, 11, 28);
  expect(escreverData(em(2026, 12, 23), agora)).toBe('Quarta, 23/12');
  expect(escreverData(em(2025, 12, 23), agora)).toBe('Terça, 23/12/2025');
});

test('separa por mês, sem juntar o mesmo mês de anos diferentes', () => {
  const treinos = [feito(3, 'A', 2026, 12, 2), feito(2, 'B', 2026, 12, 1), feito(1, 'C', 2025, 12, 1)];
  const grupos = separarPorMes(treinos, new Date(2026, 11, 28));
  expect(grupos.map((g) => [g.mes, g.treinos.length])).toEqual([['Dezembro', 2], ['Dezembro de 2025', 1]]);
});

test('resume séries iguais e detalha as diferentes', () => {
  const serie = (cargaKg, repeticoes) => ({ cargaKg, repeticoes });
  expect(descreverSeries([serie(40, 10), serie(40, 10)])).toEqual(['2 séries de 10, 40 kg']);
  expect(descreverSeries([serie(0, 12)])).toEqual(['1 série de 12, sem peso']);
  expect(descreverSeries([serie(80, 12), serie(82.5, 12)])).toEqual(['80 kg × 12', '82,5 kg × 12']);
});
