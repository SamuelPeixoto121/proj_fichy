import { Sequelize, DataTypes } from 'sequelize';
import configuracoes from '../config/database.cjs';

const config = configuracoes[process.env.NODE_ENV || 'development'];

export const sequelize = new Sequelize(config.database, config.username, config.password, config);

const { INTEGER, STRING, TEXT, BOOLEAN, DATE, DECIMAL, ENUM } = DataTypes;
export const CORES = ['amarelo', 'laranja', 'vermelho', 'rosa', 'azul', 'verde'];
const obrigatorio = (type) => ({ type, allowNull: false });

export const Usuario = sequelize.define('Usuario', {
  nome: obrigatorio(STRING(100)),
  email: { ...obrigatorio(STRING(150)), unique: true },
  senhaHash: obrigatorio(STRING(100)),
  papel: { ...obrigatorio(ENUM('aluno', 'personal')), defaultValue: 'aluno' },
  letraMaior: { ...obrigatorio(BOOLEAN), defaultValue: false },
  cor: { ...obrigatorio(ENUM(...CORES)), defaultValue: 'amarelo' },
}, { tableName: 'usuarios' });

export const Exercicio = sequelize.define('Exercicio', {
  nome: { ...obrigatorio(STRING(100)), unique: true },
  grupoMuscular: obrigatorio(STRING(30)),
  instrucoes: obrigatorio(TEXT),
}, { tableName: 'exercicios' });

export const Ficha = sequelize.define('Ficha', {
  nome: obrigatorio(STRING(60)),
  ordem: { ...obrigatorio(INTEGER), defaultValue: 0 },
  ativa: { ...obrigatorio(BOOLEAN), defaultValue: true },
}, { tableName: 'fichas' });

export const FichaExercicio = sequelize.define('FichaExercicio', {
  ordem: { ...obrigatorio(INTEGER), defaultValue: 0 },
  series: { ...obrigatorio(INTEGER), defaultValue: 3 },
  repeticoes: { ...obrigatorio(INTEGER), defaultValue: 12 },
  descansoSeg: { ...obrigatorio(INTEGER), defaultValue: 60 },
}, { tableName: 'ficha_exercicios' });

export const Treino = sequelize.define('Treino', {
  iniciadoEm: obrigatorio(DATE),
  finalizadoEm: DATE,
}, { tableName: 'treinos' });

export const SerieFeita = sequelize.define('SerieFeita', {
  numero: obrigatorio(INTEGER),
  cargaKg: obrigatorio(DECIMAL(5, 1)),
  repeticoes: obrigatorio(INTEGER),
}, { tableName: 'series_feitas' });

// Quem treina e quem montou a ficha são ligações separadas (prepara o personal).
Usuario.hasMany(Ficha, { as: 'fichas', foreignKey: 'alunoId' });
Ficha.belongsTo(Usuario, { as: 'aluno', foreignKey: 'alunoId' });
Ficha.belongsTo(Usuario, { as: 'criadaPor', foreignKey: 'criadaPorId' });

Ficha.hasMany(FichaExercicio, { as: 'itens', foreignKey: 'fichaId' });
FichaExercicio.belongsTo(Ficha, { as: 'ficha', foreignKey: 'fichaId' });
FichaExercicio.belongsTo(Exercicio, { as: 'exercicio', foreignKey: 'exercicioId' });

Usuario.hasMany(Treino, { as: 'treinos', foreignKey: 'alunoId' });
Treino.belongsTo(Usuario, { as: 'aluno', foreignKey: 'alunoId' });
Treino.belongsTo(Ficha, { as: 'ficha', foreignKey: 'fichaId' });

Treino.hasMany(SerieFeita, { as: 'series', foreignKey: 'treinoId' });
SerieFeita.belongsTo(Treino, { as: 'treino', foreignKey: 'treinoId' });
SerieFeita.belongsTo(Exercicio, { as: 'exercicio', foreignKey: 'exercicioId' });
