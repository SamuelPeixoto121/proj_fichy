import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import seeder from '../../backend/src/database/seeders/20261222000100-exercicios-iniciais.cjs';
import { GUIAS } from '../src/dados/guias.js';

const nomes = seeder.exercicios.map(([nome]) => nome);

test('todo exercício inicial tem guia, e não sobra guia sem exercício', () => {
  expect(Object.keys(GUIAS).sort()).toEqual([...nomes].sort());
});

test.each(nomes)('o guia de %s está completo e com as duas imagens', (nome) => {
  const { imagem, preparo, passos, cuidados, ...textos } = GUIAS[nome];

  for (const campo of ['treina', 'usar', 'segurar', 'direcao', 'respirar']) {
    expect(textos[campo], campo).toBeTruthy();
  }
  for (const lista of [preparo, passos, cuidados]) expect(lista.length).toBeGreaterThan(1);

  const [arquivo, tipo] = imagem.split('.');
  for (const n of [1, 2]) {
    expect(existsSync(`public/exercicios/${arquivo}-${n}.${tipo}`)).toBe(true);
  }
});
