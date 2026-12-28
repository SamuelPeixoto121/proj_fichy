import { Op } from 'sequelize';
import { validarSerie } from '../services/validarSerie.js';

const POR_PAGINA = 20;

const nomeDaFicha = (treino) => treino.ficha?.nome ?? 'Treino';
const serieParaTela = ({ numero, cargaKg, repeticoes }) => ({ numero, cargaKg: Number(cargaKg), repeticoes });

function itensDoTreino(treino, anteriores) {
  const doExercicio = (lista, id) => lista.filter((s) => s.exercicioId === id).map(serieParaTela);
  const daFicha = (treino.ficha?.itens ?? []).map(({ exercicioId, exercicio, series, repeticoes }) =>
    ({ exercicioId, exercicio, series, repeticoes }));

  // Exercício que saiu da ficha depois de feito continua aparecendo no treino.
  for (const { exercicioId, exercicio, repeticoes } of treino.series) {
    if (!daFicha.some((i) => i.exercicioId === exercicioId)) {
      daFicha.push({ exercicioId, exercicio, series: 0, repeticoes });
    }
  }

  return daFicha.map(({ exercicioId, exercicio, series, repeticoes }) => {
    const feitas = doExercicio(treino.series, exercicioId);
    return {
      exercicioId,
      nome: exercicio.nome,
      instrucoes: exercicio.instrucoes,
      series: Math.max(series, ...feitas.map((s) => s.numero)),
      repeticoes,
      feitas,
      anteriores: doExercicio(anteriores, exercicioId),
    };
  });
}

export function criarTreinoController({ Treino, SerieFeita, Ficha, FichaExercicio, cargasAnteriores }) {
  // Toda busca filtra pelo dono: o treino de outra pessoa "não existe" (404).
  const buscar = (req, opcoes = {}) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) ? Treino.findOne({ where: { alunoId: req.usuarioId, id }, ...opcoes }) : null;
  };
  const buscarAberto = (req, opcoes = {}) =>
    Treino.findOne({ where: { alunoId: req.usuarioId, finalizadoEm: null }, ...opcoes });

  const naoEncontrado = (res) => res.status(404).json({ erro: 'Treino não encontrado.' });
  const jaTerminou = (res) => res.status(409).json({ erro: 'Este treino já terminou.' });

  function lerSerie(req) {
    const exercicioId = Number(req.params.exercicioId);
    const numero = Number(req.params.numero);
    const valida = Number.isInteger(exercicioId) && Number.isInteger(numero) && numero >= 1 && numero <= 10;
    return valida ? { exercicioId, numero } : null;
  }

  return {
    // Dados da tela Início: o treino em andamento e os últimos terminados.
    async resumo(req, res) {
      const comFicha = { include: [{ association: 'ficha' }] };
      const aberto = await buscarAberto(req, comFicha);
      const todos = await Treino.findAll({
        where: { alunoId: req.usuarioId },
        ...comFicha,
        order: [['id', 'DESC']],
        limit: 15,
      });

      res.json({
        aberto: aberto && { id: aberto.id, nome: nomeDaFicha(aberto) },
        ultimos: todos
          .filter((t) => t.finalizadoEm)
          .map((t) => ({ id: t.id, fichaId: t.fichaId, nome: nomeDaFicha(t), finalizadoEm: t.finalizadoEm })),
      });
    },

    // Histórico, do mais novo para o mais antigo. "antesDe" é o id do último treino já mostrado.
    async listar(req, res) {
      const { antesDe } = req.query;
      const where = { alunoId: req.usuarioId, finalizadoEm: { [Op.ne]: null } };

      if (antesDe !== undefined) {
        const id = Number(antesDe);
        if (!Number.isInteger(id) || id < 1) return res.status(400).json({ erro: 'Treino não encontrado.' });
        where.id = { [Op.lt]: id };
      }

      // Busca um a mais só para saber se ainda há treinos mais antigos.
      const treinos = await Treino.findAll({
        where,
        include: [{ association: 'ficha' }],
        order: [['id', 'DESC']],
        limit: POR_PAGINA + 1,
      });

      res.json({
        treinos: treinos.slice(0, POR_PAGINA).map((t) => ({
          id: t.id,
          nome: nomeDaFicha(t),
          iniciadoEm: t.iniciadoEm,
          finalizadoEm: t.finalizadoEm,
        })),
        temMais: treinos.length > POR_PAGINA,
      });
    },

    async comecar(req, res) {
      const fichaId = Number(req.body?.fichaId);
      const ficha = Number.isInteger(fichaId)
        && await Ficha.findOne({ where: { id: fichaId, alunoId: req.usuarioId, ativa: true } });
      if (!ficha) return res.status(404).json({ erro: 'Ficha não encontrada.' });

      if (await buscarAberto(req)) {
        return res.status(409).json({ erro: 'Você já tem um treino em andamento. Termine ele antes de começar outro.' });
      }

      const treino = await Treino.create({ alunoId: req.usuarioId, fichaId, iniciadoEm: new Date() });
      res.status(201).json({ id: treino.id });
    },

    async abrir(req, res) {
      const treino = await buscar(req, {
        include: [
          { association: 'ficha', include: [{ association: 'itens', include: [{ association: 'exercicio' }] }] },
          { association: 'series', include: [{ association: 'exercicio' }] },
        ],
        order: [['ficha', 'itens', 'ordem', 'ASC'], ['series', 'numero', 'ASC']],
      });
      if (!treino) return naoEncontrado(res);

      const exercicioIds = (treino.ficha?.itens ?? []).map((i) => i.exercicioId);
      const anteriores = treino.finalizadoEm
        ? []
        : await cargasAnteriores({ alunoId: req.usuarioId, treinoId: treino.id, exercicioIds });

      res.json({
        treino: {
          id: treino.id,
          nome: nomeDaFicha(treino),
          iniciadoEm: treino.iniciadoEm,
          finalizadoEm: treino.finalizadoEm ?? null,
          itens: itensDoTreino(treino, anteriores),
        },
      });
    },

    // PUT pode ser repetido sem duplicar: o app reenvia a série se a internet falhar.
    async salvarSerie(req, res) {
      const treino = await buscar(req);
      if (!treino) return naoEncontrado(res);
      if (treino.finalizadoEm) return jaTerminou(res);

      const serie = lerSerie(req);
      const naFicha = serie
        && await FichaExercicio.count({ where: { fichaId: treino.fichaId, exercicioId: serie.exercicioId } });
      if (!naFicha) return res.status(400).json({ erro: 'Este exercício não está na ficha.' });

      const { erro, ...dados } = validarSerie(req.body);
      if (erro) return res.status(400).json({ erro });

      await SerieFeita.upsert({ treinoId: treino.id, ...serie, ...dados });
      res.status(204).end();
    },

    async desfazerSerie(req, res) {
      const treino = await buscar(req);
      if (!treino) return naoEncontrado(res);
      if (treino.finalizadoEm) return jaTerminou(res);

      const serie = lerSerie(req);
      if (serie) await SerieFeita.destroy({ where: { treinoId: treino.id, ...serie } });
      res.status(204).end();
    },

    async finalizar(req, res) {
      const treino = await buscar(req);
      if (!treino) return naoEncontrado(res);
      if (treino.finalizadoEm) return res.json({ guardado: true });

      // Treino sem nenhuma série não entra no histórico.
      if (await SerieFeita.count({ where: { treinoId: treino.id } }) === 0) {
        await treino.destroy();
        return res.json({ guardado: false });
      }

      await treino.update({ finalizadoEm: new Date() });
      res.json({ guardado: true });
    },
  };
}
