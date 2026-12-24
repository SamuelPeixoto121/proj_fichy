import { Op, col, fn } from 'sequelize';

// Para cada exercício, as séries do último treino em que a pessoa fez ele.
export const buscarCargasAnteriores = (SerieFeita) => async ({ alunoId, treinoId, exercicioIds }) => {
  const ultimos = await SerieFeita.findAll({
    attributes: ['exercicioId', [fn('MAX', col('treino_id')), 'treinoId']],
    where: { exercicioId: exercicioIds, treinoId: { [Op.lt]: treinoId } },
    include: [{ association: 'treino', attributes: [], where: { alunoId } }],
    group: ['exercicioId'],
    raw: true,
  });
  if (ultimos.length === 0) return [];

  return SerieFeita.findAll({
    where: { [Op.or]: ultimos.map(({ exercicioId, treinoId: id }) => ({ exercicioId, treinoId: id })) },
    order: [['numero', 'ASC']],
  });
};
