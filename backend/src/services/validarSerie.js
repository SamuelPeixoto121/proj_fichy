// Devolve { erro } ou { cargaKg, repeticoes }.
export function validarSerie(corpo) {
  const { cargaKg, repeticoes } = corpo ?? {};

  if (typeof cargaKg !== 'number' || !(cargaKg >= 0 && cargaKg <= 999)) {
    return { erro: 'Escolha uma carga de 0 a 999 kg.' };
  }
  if (!Number.isInteger(repeticoes) || repeticoes < 1 || repeticoes > 100) {
    return { erro: 'Escolha de 1 a 100 repetições.' };
  }
  return { cargaKg: Math.round(cargaKg * 10) / 10, repeticoes };
}
