'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('usuarios', 'cor', {
      type: Sequelize.ENUM('amarelo', 'laranja', 'vermelho', 'rosa', 'azul', 'verde'),
      allowNull: false,
      defaultValue: 'amarelo',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('usuarios', 'cor');
  },
};
