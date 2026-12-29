// Todas as chamadas à API passam por aqui.
const SEM_SERVIDOR = 'Não foi possível falar com o servidor. Confira sua internet e tente de novo.';

export class ErroDaApi extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.status = status;
  }
}

async function chamar(metodo, rota, corpo) {
  let resposta;

  try {
    resposta = await fetch(`/api${rota}`, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroDaApi(SEM_SERVIDOR, 0);
  }

  if (resposta.status === 204) return null;

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || !dados) {
    throw new ErroDaApi(dados?.erro ?? SEM_SERVIDOR, resposta.status);
  }
  return dados;
}

export const buscarUsuario = () => chamar('GET', '/auth/eu');
export const cadastrar = (dados) => chamar('POST', '/auth/cadastro', dados);
export const entrar = (dados) => chamar('POST', '/auth/login', dados);
export const mudarPreferencias = (dados) => chamar('PATCH', '/auth/eu', dados);
export const sair = () => chamar('POST', '/auth/logout');

export const buscarExercicios = () => chamar('GET', '/exercicios');

export const buscarFichas = () => chamar('GET', '/fichas');
export const buscarFicha = (id) => chamar('GET', `/fichas/${encodeURIComponent(id)}`);
export const criarFicha = (dados) => chamar('POST', '/fichas', dados);
export const editarFicha = (id, dados) => chamar('PUT', `/fichas/${id}`, dados);
export const apagarFicha = (id) => chamar('DELETE', `/fichas/${id}`);

export const comecarTreino = (fichaId) => chamar('POST', '/treinos', { fichaId });
export const buscarHistorico = (antesDe) => chamar('GET', antesDe ? `/treinos?antesDe=${antesDe}` : '/treinos');
export const buscarTreino = (id) => chamar('GET', `/treinos/${encodeURIComponent(id)}`);
export const finalizarTreino = (id) => chamar('PATCH', `/treinos/${id}/finalizar`);
// "qual" é "exercício/número", por exemplo "3/1".
export const salvarSerie = (id, qual, serie) => chamar('PUT', `/treinos/${id}/series/${qual}`, serie);
export const desfazerSerie = (id, qual) => chamar('DELETE', `/treinos/${id}/series/${qual}`);

export async function buscarInicio() {
  const [resumo, { fichas }] = await Promise.all([chamar('GET', '/treinos/resumo'), buscarFichas()]);
  return { ...resumo, fichas };
}
