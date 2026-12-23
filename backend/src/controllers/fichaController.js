import { validarFicha } from '../services/validarFicha.js';

const paraTela = (ficha) => ({
  id: ficha.id,
  nome: ficha.nome,
  itens: ficha.itens.map((item) => ({
    exercicioId: item.exercicioId,
    nome: item.exercicio.nome,
    grupoMuscular: item.exercicio.grupoMuscular,
    instrucoes: item.exercicio.instrucoes,
    series: item.series,
    repeticoes: item.repeticoes,
  })),
});

export function criarFichaController({ Ficha, FichaExercicio, Exercicio, transacao }) {
  // Toda busca filtra pelo dono: a ficha de outra pessoa "não existe" (404).
  const daPessoa = (req) => ({ alunoId: req.usuarioId, ativa: true });
  const comItens = {
    include: [{ association: 'itens', include: [{ association: 'exercicio' }] }],
    order: [['id', 'ASC'], ['itens', 'ordem', 'ASC']],
  };

  const buscar = (req, opcoes = {}) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) ? Ficha.findOne({ where: { ...daPessoa(req), id }, ...opcoes }) : null;
  };
  const naoEncontrada = (res) => res.status(404).json({ erro: 'Ficha não encontrada.' });

  async function conferir(corpo) {
    const dados = validarFicha(corpo);
    if (dados.erro) return dados;

    const ids = dados.itens.map((i) => i.exercicioId);
    const existentes = await Exercicio.count({ where: { id: ids } });
    return existentes === ids.length ? dados : { erro: 'Exercício não encontrado.' };
  }

  const salvarItens = (fichaId, itens, transaction) =>
    FichaExercicio.bulkCreate(itens.map((item, ordem) => ({ ...item, fichaId, ordem })), { transaction });

  return {
    async listar(req, res) {
      const fichas = await Ficha.findAll({ where: daPessoa(req), ...comItens });
      res.json({ fichas: fichas.map(paraTela) });
    },

    async abrir(req, res) {
      const ficha = await buscar(req, comItens);
      if (!ficha) return naoEncontrada(res);
      res.json({ ficha: paraTela(ficha) });
    },

    async criar(req, res) {
      const { erro, nome, itens } = await conferir(req.body);
      if (erro) return res.status(400).json({ erro });

      const id = await transacao(async (transaction) => {
        const ficha = await Ficha.create(
          { nome, alunoId: req.usuarioId, criadaPorId: req.usuarioId },
          { transaction }
        );
        await salvarItens(ficha.id, itens, transaction);
        return ficha.id;
      });
      res.status(201).json({ id });
    },

    async editar(req, res) {
      const ficha = await buscar(req);
      if (!ficha) return naoEncontrada(res);

      const { erro, nome, itens } = await conferir(req.body);
      if (erro) return res.status(400).json({ erro });

      await transacao(async (transaction) => {
        await ficha.update({ nome }, { transaction });
        await FichaExercicio.destroy({ where: { fichaId: ficha.id }, transaction });
        await salvarItens(ficha.id, itens, transaction);
      });
      res.json({ id: ficha.id });
    },

    // A ficha só é desativada: o histórico de treinos continua sabendo o nome dela.
    async apagar(req, res) {
      const ficha = await buscar(req);
      if (!ficha) return naoEncontrada(res);

      await ficha.update({ ativa: false });
      res.status(204).end();
    },
  };
}
