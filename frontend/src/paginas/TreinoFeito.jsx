import { useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import Carregamento from '../componentes/Carregamento.jsx';
import Voltar from '../componentes/Voltar.jsx';
import { useBusca } from '../hooks/useBusca.js';
import { buscarTreino } from '../servicos/api.js';
import { descreverSeries, escreverData } from '../utils/historico.js';
import { duracao } from '../utils/treino.js';

// Um treino do histórico, com o que foi feito em cada exercício.
export default function TreinoFeito({ id }) {
  const buscar = useCallback(() => buscarTreino(id), [id]);
  const busca = useBusca(buscar);
  const treino = busca.dados?.treino;

  if (treino && !treino.finalizadoEm) return <Navigate to={`/treino/${treino.id}`} replace />;

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/historico" />
        <h1>{treino ? escreverData(treino.finalizadoEm) : 'Treino'}</h1>
        {treino && <p>{[treino.nome, duracao(treino)].filter(Boolean).join(', ')}</p>}
      </header>
      <main>
        {!treino && <Carregamento busca={busca} />}
        {treino && (
          <ul className="lista">
            {treino.itens.filter((i) => i.feitas.length > 0).map((item) => (
              <li key={item.exercicioId}>
                <h2>{item.nome}</h2>
                {descreverSeries(item.feitas).map((texto, i) => <p key={i} className="apoio">{texto}</p>)}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
