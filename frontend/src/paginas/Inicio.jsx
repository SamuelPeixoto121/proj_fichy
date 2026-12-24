import { Link } from 'react-router-dom';
import AvisoErro from '../componentes/AvisoErro.jsx';
import BarraAnilhas from '../componentes/BarraAnilhas.jsx';
import Carregamento from '../componentes/Carregamento.jsx';
import Menu from '../componentes/Menu.jsx';
import { useBusca } from '../hooks/useBusca.js';
import { useComecarTreino } from '../hooks/useComecarTreino.js';
import { useSessao } from '../hooks/useSessao.jsx';
import { buscarInicio } from '../servicos/api.js';
import { resumoFicha } from '../utils/resumoFicha.js';
import { escreverDia, plural, proximaFicha, treinosDaSemana } from '../utils/treino.js';

function escreverHoje() {
  const texto = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return texto[0].toUpperCase() + texto.slice(1);
}

export default function Inicio() {
  const { usuario } = useSessao();
  const busca = useBusca(buscarInicio);

  return (
    <div className="tela">
      <header className="topo">
        <p>{escreverHoje()}</p>
        <h1>Olá, {usuario.nome}</h1>
      </header>
      <main>
        {busca.dados ? <Painel {...busca.dados} /> : <Carregamento busca={busca} />}
      </main>
      <Menu />
    </div>
  );
}

function Painel({ aberto, ultimos, fichas }) {
  const { erro, ocupado, comecar } = useComecarTreino();

  if (fichas.length === 0 && !aberto && ultimos.length === 0) {
    return (
      <>
        <p>Para começar, monte sua primeira ficha com os exercícios que você faz na academia.</p>
        <div className="acoes">
          <Link className="botao" to="/fichas/nova">Criar minha primeira ficha</Link>
          <Link className="botao-secundario" to="/exercicios">Ver exercícios</Link>
        </div>
      </>
    );
  }

  const feitos = treinosDaSemana(ultimos);
  const sugerida = proximaFicha(fichas, ultimos);

  return (
    <>
      <section>
        <h2>Sua semana</h2>
        <BarraAnilhas feitas={feitos} />
        <p className="apoio centro">
          {feitos ? plural(feitos, 'treino feito', 'treinos feitos') : 'Nenhum treino ainda. Vamos começar?'}
        </p>
      </section>

      <section className="treino-do-dia">
        <p className="apoio">{aberto ? 'Treino em andamento' : 'Próximo treino'}</p>
        <h2>{aberto?.nome ?? sugerida?.nome ?? 'Nenhuma ficha'}</h2>
        {!aberto && sugerida && <p className="apoio">{resumoFicha(sugerida)}</p>}
      </section>

      <AvisoErro>{erro}</AvisoErro>
      <div className="acoes">
        {aberto && <Link className="botao" to={`/treino/${aberto.id}`}>Continuar treino</Link>}
        {!aberto && sugerida && (
          <button type="button" className="botao" disabled={ocupado} onClick={() => comecar(sugerida.id)}>
            {ocupado ? 'Começando...' : 'Começar treino'}
          </button>
        )}
        {!aberto && !sugerida && <Link className="botao" to="/fichas/nova">Criar nova ficha</Link>}
        {!aberto && fichas.length > 1 && (
          <Link className="botao-secundario" to="/escolher-treino">Escolher outro treino</Link>
        )}
        <Link className="botao-texto" to="/exercicios">Ver exercícios</Link>
      </div>
      {ultimos[0] && (
        <p className="apoio centro">Último treino: {escreverDia(ultimos[0].finalizadoEm)}, {ultimos[0].nome}</p>
      )}
    </>
  );
}
