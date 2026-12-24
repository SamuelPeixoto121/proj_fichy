import AvisoErro from '../componentes/AvisoErro.jsx';
import Carregamento from '../componentes/Carregamento.jsx';
import Voltar from '../componentes/Voltar.jsx';
import { useBusca } from '../hooks/useBusca.js';
import { useComecarTreino } from '../hooks/useComecarTreino.js';
import { buscarFichas } from '../servicos/api.js';
import { resumoFicha } from '../utils/resumoFicha.js';

export default function EscolherTreino() {
  const busca = useBusca(buscarFichas);
  const { erro, ocupado, comecar } = useComecarTreino();

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/" />
        <h1>Escolher treino</h1>
      </header>
      <main>
        <AvisoErro>{erro}</AvisoErro>
        {!busca.dados && <Carregamento busca={busca} />}
        <ul className="lista">
          {busca.dados?.fichas.map((ficha) => (
            <li key={ficha.id} className="linha">
              <div>
                <h2>{ficha.nome}</h2>
                <p className="apoio">{resumoFicha(ficha)}</p>
              </div>
              <button type="button" className="botao-pequeno" aria-label={`Começar ${ficha.nome}`} disabled={ocupado} onClick={() => comecar(ficha.id)}>
                Começar
              </button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
