const inteiroEntre = (valor, minimo, maximo) =>
  Number.isInteger(valor) && valor >= minimo && valor <= maximo;

// Devolve { erro } ou { nome, itens } já limpos.
export function validarFicha(corpo) {
  const nome = typeof corpo?.nome === 'string' ? corpo.nome.trim() : '';
  const itens = Array.isArray(corpo?.itens) ? corpo.itens : [];

  if (nome.length < 1 || nome.length > 60) return { erro: 'Escreva o nome da ficha.' };
  if (itens.length < 1) return { erro: 'Adicione pelo menos um exercício.' };
  if (itens.length > 20) return { erro: 'Uma ficha pode ter no máximo 20 exercícios.' };

  for (const item of itens) {
    if (!inteiroEntre(item?.exercicioId, 1, 2147483647)) return { erro: 'Exercício não encontrado.' };
    if (!inteiroEntre(item.series, 1, 10)) return { erro: 'Escolha de 1 a 10 séries.' };
    if (!inteiroEntre(item.repeticoes, 1, 50)) return { erro: 'Escolha de 1 a 50 repetições.' };
  }
  if (new Set(itens.map((i) => i.exercicioId)).size !== itens.length) {
    return { erro: 'O mesmo exercício aparece duas vezes na ficha.' };
  }

  return {
    nome,
    itens: itens.map(({ exercicioId, series, repeticoes }) => ({ exercicioId, series, repeticoes })),
  };
}
