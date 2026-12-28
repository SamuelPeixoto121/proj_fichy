import { escreverCarga, plural } from './treino.js';

const maiuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);
const outroAno = (dia, agora) => dia.getFullYear() !== agora.getFullYear();

// Ex.: "Sábado, 26/12". O ano só aparece quando não é o atual.
export function escreverData(data, agora = new Date()) {
  const dia = new Date(data);
  const semana = dia.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0];
  const numeros = dia.toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: outroAno(dia, agora) ? 'numeric' : undefined,
  });
  return `${maiuscula(semana)}, ${numeros}`;
}

// Junta os treinos seguidos do mesmo mês: [{ mes: 'Dezembro', treinos: [...] }]
export function separarPorMes(treinos, agora = new Date()) {
  const grupos = [];
  for (const treino of treinos) {
    const dia = new Date(treino.finalizadoEm);
    const mes = maiuscula(dia.toLocaleDateString('pt-BR', {
      month: 'long', year: outroAno(dia, agora) ? 'numeric' : undefined,
    }));
    if (grupos.at(-1)?.mes !== mes) grupos.push({ mes, treinos: [] });
    grupos.at(-1).treinos.push(treino);
  }
  return grupos;
}

// Séries iguais viram uma linha só; se algo mudou, cada série tem a sua linha.
export function descreverSeries(feitas) {
  const [{ cargaKg, repeticoes }] = feitas;
  if (feitas.every((f) => f.cargaKg === cargaKg && f.repeticoes === repeticoes)) {
    return [`${plural(feitas.length, 'série', 'séries')} de ${repeticoes}, ${escreverCarga(cargaKg)}`];
  }
  return feitas.map((f) => `${escreverCarga(f.cargaKg)} × ${f.repeticoes}`);
}
