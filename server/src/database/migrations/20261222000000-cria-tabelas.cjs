'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const { INTEGER, STRING, TEXT, BOOLEAN, DATE, DECIMAL, ENUM } = Sequelize;

    const id = { type: INTEGER, autoIncrement: true, primaryKey: true };
    const datas = {
      created_at: { type: DATE, allowNull: false },
      updated_at: { type: DATE, allowNull: false },
    };
    const liga = (tabela, onDelete = 'CASCADE') => ({
      type: INTEGER,
      allowNull: onDelete === 'SET NULL',
      references: { model: tabela, key: 'id' },
      onDelete,
      onUpdate: 'CASCADE',
    });

    await queryInterface.createTable('usuarios', {
      id,
      nome: { type: STRING(100), allowNull: false },
      email: { type: STRING(150), allowNull: false, unique: true },
      senha_hash: { type: STRING(100), allowNull: false },
      papel: { type: ENUM('aluno', 'personal'), allowNull: false, defaultValue: 'aluno' },
      ...datas,
    });

    await queryInterface.createTable('exercicios', {
      id,
      nome: { type: STRING(100), allowNull: false, unique: true },
      grupo_muscular: { type: STRING(30), allowNull: false },
      instrucoes: { type: TEXT, allowNull: false },
      ...datas,
    });

    await queryInterface.createTable('fichas', {
      id,
      nome: { type: STRING(60), allowNull: false },
      ordem: { type: INTEGER, allowNull: false, defaultValue: 0 },
      ativa: { type: BOOLEAN, allowNull: false, defaultValue: true },
      aluno_id: liga('usuarios'),
      criada_por_id: liga('usuarios'),
      ...datas,
    });

    await queryInterface.createTable('ficha_exercicios', {
      id,
      ficha_id: liga('fichas'),
      exercicio_id: liga('exercicios', 'RESTRICT'),
      ordem: { type: INTEGER, allowNull: false, defaultValue: 0 },
      series: { type: INTEGER, allowNull: false, defaultValue: 3 },
      repeticoes: { type: INTEGER, allowNull: false, defaultValue: 12 },
      descanso_seg: { type: INTEGER, allowNull: false, defaultValue: 60 },
      ...datas,
    });
    await queryInterface.addIndex('ficha_exercicios', ['ficha_id', 'exercicio_id'], { unique: true });

    await queryInterface.createTable('treinos', {
      id,
      aluno_id: liga('usuarios'),
      ficha_id: liga('fichas', 'SET NULL'),
      iniciado_em: { type: DATE, allowNull: false },
      finalizado_em: { type: DATE, allowNull: true },
      ...datas,
    });

    await queryInterface.createTable('series_feitas', {
      id,
      treino_id: liga('treinos'),
      exercicio_id: liga('exercicios', 'RESTRICT'),
      numero: { type: INTEGER, allowNull: false },
      carga_kg: { type: DECIMAL(5, 1), allowNull: false },
      repeticoes: { type: INTEGER, allowNull: false },
      ...datas,
    });
    await queryInterface.addIndex('series_feitas', ['treino_id', 'exercicio_id', 'numero'], { unique: true });
  },

  async down(queryInterface) {
    for (const tabela of ['series_feitas', 'treinos', 'ficha_exercicios', 'fichas', 'exercicios', 'usuarios']) {
      await queryInterface.dropTable(tabela);
    }
  },
};
