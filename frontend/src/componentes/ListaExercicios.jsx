import { useState } from 'react';
import Carregamento from './Carregamento.jsx';
import { useBusca } from '../hooks/useBusca.js';
import { buscarExercicios } from '../servicos/api.js';

// "acao" é opcional: recebe o exercício e devolve o botão que aparece ao lado dele.
export default function ListaExercicios({ acao }) {
  const busca = useBusca(buscarExercicios);
  const [escolhido, setEscolhido] = useState('');

  if (!busca.dados) return <Carregamento busca={busca} />;

  const { exercicios } = busca.dados;
  const grupos = [...new Set(exercicios.map((e) => e.grupoMuscular))];
  const grupo = escolhido || grupos[0];

  if (exercicios.length === 0) return <p>Nenhum exercício cadastrado ainda.</p>;

  return (
    <>
      <div className="filtros" role="group" aria-label="Parte do corpo">
        {grupos.map((g) => (
          <button key={g} type="button" className="filtro" aria-pressed={g === grupo} onClick={() => setEscolhido(g)}>
            {g}
          </button>
        ))}
      </div>
      <ul className="lista">
        {exercicios.filter((e) => e.grupoMuscular === grupo).map((e) => (
          <li key={e.id} className="linha">
            <div>
              <h2>{e.nome}</h2>
              <p className="apoio">{e.instrucoes}</p>
            </div>
            {acao?.(e)}
          </li>
        ))}
      </ul>
    </>
  );
}
