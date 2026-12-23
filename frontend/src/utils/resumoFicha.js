// Ex.: "Peito e braços, 5 exercícios"
export function resumoFicha({ itens }) {
  const grupos = [...new Set(itens.map((i) => i.grupoMuscular))];
  const nomes = grupos.map((g, i) => (i === 0 ? g : g.toLowerCase()));
  const ultimo = nomes.pop();
  const partes = nomes.length ? `${nomes.join(', ')} e ${ultimo}` : ultimo;

  return `${partes}, ${contarExercicios(itens.length)}`;
}

export const contarExercicios = (total) => `${total} ${total === 1 ? 'exercício' : 'exercícios'}`;
