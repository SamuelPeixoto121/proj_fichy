const DIA = 24 * 60 * 60 * 1000;

export const plural = (total, um, varios) => `${total} ${total === 1 ? um : varios}`;

export const escreverCarga = (kg) => (kg ? `${String(kg).replace('.', ',')} kg` : 'sem peso');

// A semana começa na segunda-feira, no horário do celular da pessoa.
export function treinosDaSemana(ultimos, agora = new Date()) {
  const segunda = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - ((agora.getDay() + 6) % 7));
  return ultimos.filter((t) => new Date(t.finalizadoEm) >= segunda).length;
}

// Sugere a ficha seguinte à do último treino: depois do A vem o B, e no fim volta ao A.
export function proximaFicha(fichas, ultimos) {
  const posicao = fichas.findIndex((f) => f.id === ultimos[0]?.fichaId);
  return fichas[(posicao + 1) % fichas.length];
}

export function escreverDia(data, agora = new Date()) {
  const dia = new Date(data);
  const meiaNoite = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const distancia = Math.round((meiaNoite(agora) - meiaNoite(dia)) / DIA);

  if (distancia === 0) return 'hoje';
  if (distancia === 1) return 'ontem';
  if (distancia < 7) return dia.toLocaleDateString('pt-BR', { weekday: 'long' });
  return dia.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
}

// Se o app ficou aberto por muitas horas, o tempo não quer dizer nada e não aparece.
export function duracao({ iniciadoEm, finalizadoEm }) {
  const minutos = Math.round((new Date(finalizadoEm) - new Date(iniciadoEm)) / 60000);
  return minutos >= 1 && minutos <= 300 ? plural(minutos, 'minuto', 'minutos') : '';
}
