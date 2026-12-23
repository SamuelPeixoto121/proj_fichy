import { useState } from 'react';
import AvisoErro from '../componentes/AvisoErro.jsx';
import Voltar from '../componentes/Voltar.jsx';
import { useBusca } from '../hooks/useBusca.js';
import { buscarExercicios } from '../servicos/api.js';

export default function Exercicios() {
  const { dados, erro, carregar } = useBusca(buscarExercicios);
  const [escolhido, setEscolhido] = useState('');

  const exercicios = dados?.exercicios ?? [];
  const grupos = [...new Set(exercicios.map((e) => e.grupoMuscular))];
  const grupo = escolhido || grupos[0];

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/" />
        <h1>Exercícios</h1>
      </header>
      <main>
        <AvisoErro>{erro}</AvisoErro>
        {erro && <button className="botao" onClick={carregar}>Tentar de novo</button>}
        {!dados && !erro && <p role="status">Carregando...</p>}
        {dados && exercicios.length === 0 && <p>Nenhum exercício cadastrado ainda.</p>}

        {grupos.length > 0 && (
          <div className="filtros" role="group" aria-label="Parte do corpo">
            {grupos.map((g) => (
              <button key={g} className="filtro" aria-pressed={g === grupo} onClick={() => setEscolhido(g)}>
                {g}
              </button>
            ))}
          </div>
        )}

        <ul className="lista">
          {exercicios.filter((e) => e.grupoMuscular === grupo).map((e) => (
            <li key={e.id}>
              <h2>{e.nome}</h2>
              <p className="apoio">{e.instrucoes}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
