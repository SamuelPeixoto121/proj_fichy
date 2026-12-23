import { expect, test } from 'vitest';
import seeder from '../../backend/src/database/seeders/20261222000100-exercicios-iniciais.cjs';
import { quadrosDo } from '../src/utils/poses.js';

test('todo exercício inicial tem desenho, sem ponto inválido', () => {
  for (const [nome] of seeder.exercicios) {
    const quadros = quadrosDo(nome);
    expect(quadros, nome).not.toBeNull();

    const numeros = JSON.stringify(quadros);
    expect(numeros, nome).not.toContain('null');
  }
});

test('exercício sem desenho não quebra', () => {
  expect(quadrosDo('Exercício novo')).toBeNull();
});
