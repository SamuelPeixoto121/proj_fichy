export function criarExercicioController(Exercicio) {
  return {
    // São poucos exercícios: a tela recebe todos e filtra por grupo na hora.
    async listar(req, res) {
      const exercicios = await Exercicio.findAll({
        attributes: ['id', 'nome', 'grupoMuscular', 'instrucoes'],
        order: [['id', 'ASC']],
      });

      res.json({ exercicios });
    },
  };
}
