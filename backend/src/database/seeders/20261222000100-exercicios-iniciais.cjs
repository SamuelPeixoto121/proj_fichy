'use strict';

const exercicios = [
  ['Supino reto', 'Peito', 'Deite no banco e empurre a barra para cima.'],
  ['Supino inclinado', 'Peito', 'Como o supino reto, com o banco inclinado.'],
  ['Crucifixo', 'Peito', 'Deitado, abra e feche os braços com halteres.'],
  ['Flexão de braço', 'Peito', 'Com as mãos no chão, desça e suba o corpo reto.'],
  ['Puxada na frente', 'Costas', 'Sentado, puxe a barra até a altura do peito.'],
  ['Remada baixa', 'Costas', 'Sentado, puxe o cabo em direção à barriga.'],
  ['Remada com halter', 'Costas', 'Apoiado no banco, puxe o halter até a cintura.'],
  ['Pulldown com braços retos', 'Costas', 'Em pé, desça a barra com os braços esticados.'],
  ['Agachamento', 'Pernas', 'Desça como se fosse sentar e suba.'],
  ['Leg press', 'Pernas', 'Sentado, empurre a plataforma com os pés.'],
  ['Cadeira extensora', 'Pernas', 'Sentado, estique as pernas.'],
  ['Mesa flexora', 'Pernas', 'Deitado, dobre as pernas puxando o apoio.'],
  ['Panturrilha em pé', 'Pernas', 'Suba na ponta dos pés e desça devagar.'],
  ['Desenvolvimento com halteres', 'Ombros', 'Sentado, empurre os halteres para cima.'],
  ['Elevação lateral', 'Ombros', 'Levante os braços para os lados até a altura dos ombros.'],
  ['Elevação frontal', 'Ombros', 'Levante os braços à frente até a altura dos ombros.'],
  ['Rosca direta', 'Braços', 'Em pé, dobre os braços trazendo a barra ao peito.'],
  ['Rosca alternada', 'Braços', 'Dobre um braço de cada vez com halteres.'],
  ['Tríceps na polia', 'Braços', 'Empurre a barra para baixo com os cotovelos parados.'],
  ['Tríceps testa', 'Braços', 'Deitado, dobre os braços levando a barra perto da testa.'],
  ['Abdominal reto', 'Abdômen', 'Deitado, levante os ombros em direção aos joelhos.'],
  ['Prancha', 'Abdômen', 'Apoie os antebraços e mantenha o corpo reto.'],
  ['Elevação de pernas', 'Abdômen', 'Deitado, levante as pernas e desça devagar.'],
];

module.exports = {
  exercicios,

  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'exercicios',
      exercicios.map(([nome, grupo_muscular, instrucoes]) => ({
        nome,
        grupo_muscular,
        instrucoes,
        created_at: agora,
        updated_at: agora,
      }))
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('exercicios', { nome: exercicios.map(([nome]) => nome) });
  },
};
