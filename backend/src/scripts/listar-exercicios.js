import { sequelize, Exercicio } from '../models/index.js';

try {
  const exercicios = await Exercicio.findAll({
    order: [['grupoMuscular', 'ASC'], ['nome', 'ASC']],
  });

  console.table(exercicios.map((e) => ({ grupo: e.grupoMuscular, nome: e.nome })));
  console.log(`Total: ${exercicios.length} exercícios`);
} catch (erro) {
  console.error('Não foi possível ler o banco:', erro.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
