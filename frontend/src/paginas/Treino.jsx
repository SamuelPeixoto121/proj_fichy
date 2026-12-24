import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import Carregamento from '../componentes/Carregamento.jsx';
import Voltar from '../componentes/Voltar.jsx';
import Resumo from './Resumo.jsx';
import Treinando from './Treinando.jsx';
import { useBusca } from '../hooks/useBusca.js';
import { buscarTreino } from '../servicos/api.js';

// Em andamento, mostra a tela de treinar; terminado, mostra o resumo.
export default function Treino() {
  const { id } = useParams();
  const buscar = useCallback(() => buscarTreino(id), [id]);
  const busca = useBusca(buscar);
  const treino = busca.dados?.treino;

  if (treino?.finalizadoEm) return <Resumo treino={treino} />;
  if (treino) return <Treinando key={treino.id} treino={treino} aoTerminar={busca.carregar} />;

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/" />
        <h1>Treino</h1>
      </header>
      <main>
        <Carregamento busca={busca} />
      </main>
    </div>
  );
}
