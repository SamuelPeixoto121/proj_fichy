import { Link } from 'react-router-dom';
import Carregamento from '../componentes/Carregamento.jsx';
import Menu from '../componentes/Menu.jsx';
import { useBusca } from '../hooks/useBusca.js';
import { buscarFichas } from '../servicos/api.js';
import { resumoFicha } from '../utils/resumoFicha.js';

export default function Fichas() {
  const busca = useBusca(buscarFichas);
  const fichas = busca.dados?.fichas;

  return (
    <div className="tela">
      <header className="topo">
        <h1>Minhas fichas</h1>
      </header>
      <main>
        {!fichas && <Carregamento busca={busca} />}
        {fichas?.length === 0 && (
          <p>Você ainda não tem fichas. Crie a primeira e escolha os exercícios do seu treino.</p>
        )}
        {fichas?.length > 0 && (
          <ul className="lista">
            {fichas.map((ficha) => (
              <li key={ficha.id}>
                <Link className="linha" to={`/fichas/${ficha.id}`} aria-label={`Editar ${ficha.nome}`}>
                  <div>
                    <h2>{ficha.nome}</h2>
                    <p className="apoio">{resumoFicha(ficha)}</p>
                  </div>
                  <span className="link">Editar</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {fichas && (
          <div className="acoes">
            <Link className="botao" to="/fichas/nova">Criar nova ficha</Link>
          </div>
        )}
      </main>
      <Menu />
    </div>
  );
}
