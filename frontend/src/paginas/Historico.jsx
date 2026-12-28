import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AvisoErro from '../componentes/AvisoErro.jsx';
import Carregamento from '../componentes/Carregamento.jsx';
import Menu from '../componentes/Menu.jsx';
import TreinoFeito from './TreinoFeito.jsx';
import { useAcao } from '../hooks/useAcao.js';
import { useBusca } from '../hooks/useBusca.js';
import { buscarHistorico } from '../servicos/api.js';
import { escreverData, separarPorMes } from '../utils/historico.js';
import { duracao } from '../utils/treino.js';

// Cuida da lista (/historico) e do treino aberto (/historico/1).
// Assim, ao voltar, os treinos antigos que a pessoa carregou continuam na lista.
export default function Historico() {
  const id = useParams()['*'];
  const busca = useBusca(buscarHistorico);
  const { erro, ocupado, executar } = useAcao();
  const [antigos, setAntigos] = useState([]);
  const [ultimaParte, setUltimaParte] = useState(null);

  if (id) return <TreinoFeito key={id} id={id} />;

  const treinos = busca.dados && [...busca.dados.treinos, ...antigos];
  const temMais = (ultimaParte ?? busca.dados)?.temMais;

  const mostrarMais = () => executar(async () => {
    const parte = await buscarHistorico(treinos.at(-1).id);
    setAntigos([...antigos, ...parte.treinos]);
    setUltimaParte(parte);
  });

  return (
    <div className="tela">
      <header className="topo">
        <h1>Histórico</h1>
      </header>
      <main>
        {!treinos && <Carregamento busca={busca} />}
        {treinos?.length === 0 && (
          <>
            <p>Nenhum treino ainda. Quando você terminar o primeiro, ele aparece aqui.</p>
            <div className="acoes">
              <Link className="botao" to="/">Ir para o início</Link>
            </div>
          </>
        )}
        {treinos && separarPorMes(treinos).map((grupo) => (
          <section key={grupo.mes}>
            <h2 className="mes">{grupo.mes}</h2>
            <ul className="lista">
              {grupo.treinos.map((treino) => <Linha key={treino.id} treino={treino} />)}
            </ul>
          </section>
        ))}
        <AvisoErro>{erro}</AvisoErro>
        {temMais && (
          <div className="acoes">
            <button type="button" className="botao-secundario" disabled={ocupado} onClick={mostrarMais}>
              {ocupado ? 'Carregando...' : 'Mostrar mais antigos'}
            </button>
          </div>
        )}
      </main>
      <Menu />
    </div>
  );
}

function Linha({ treino }) {
  const dia = escreverData(treino.finalizadoEm);
  const detalhes = [treino.nome, duracao(treino)].filter(Boolean).join(', ');

  return (
    <li>
      <Link className="linha" to={`/historico/${treino.id}`} aria-label={`Ver ${dia}, ${detalhes}`}>
        <div>
          <h3>{dia}</h3>
          <p className="apoio">{detalhes}</p>
        </div>
        <span className="link">Ver</span>
      </Link>
    </li>
  );
}
