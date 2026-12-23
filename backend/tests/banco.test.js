import { describe, it, expect } from 'vitest';
import { Exercicio, Ficha, SerieFeita } from '../src/models/index.js';
import seeder from '../src/database/seeders/20261222000100-exercicios-iniciais.cjs';

describe('exercícios iniciais', () => {
  it('não têm nomes repetidos', () => {
    const nomes = seeder.exercicios.map(([nome]) => nome);

    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it('cobrem os seis grupos musculares das telas', () => {
    const grupos = new Set(seeder.exercicios.map(([, grupo]) => grupo));

    expect([...grupos].sort()).toEqual(['Abdômen', 'Braços', 'Costas', 'Ombros', 'Peito', 'Pernas']);
  });
});

describe('models', () => {
  it('separam quem treina de quem montou a ficha', () => {
    expect(Object.keys(Ficha.associations)).toEqual(expect.arrayContaining(['aluno', 'criadaPor']));
  });

  it('usam os nomes de coluna do banco', () => {
    expect(Exercicio.getAttributes().grupoMuscular.field).toBe('grupo_muscular');
    expect(SerieFeita.getAttributes().cargaKg.field).toBe('carga_kg');
  });
});
