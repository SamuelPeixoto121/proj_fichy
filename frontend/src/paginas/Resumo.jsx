import { Link } from 'react-router-dom';
import BarraAnilhas from '../componentes/BarraAnilhas.jsx';
import { duracao, escreverCarga, plural } from '../utils/treino.js';

export default function Resumo({ treino }) {
  const feitos = treino.itens.filter((i) => i.feitas.length > 0);
  const total = feitos.reduce((soma, i) => soma + i.feitas.length, 0);

  function descrever({ feitas }) {
    const maior = Math.max(...feitas.map((f) => f.cargaKg));
    const series = plural(feitas.length, 'série', 'séries');
    return maior ? `${series}, ${escreverCarga(maior)}` : series;
  }

  return (
    <div className="tela">
      <header className="topo">
        <h1>Treino concluído!</h1>
        <p>{[treino.nome, duracao(treino)].filter(Boolean).join(', ')}</p>
      </header>
      <main>
        <div>
          <BarraAnilhas feitas={3} />
          <p className="serie">{plural(total, 'série feita', 'séries feitas')}</p>
        </div>
        <ul className="lista">
          {feitos.map((item) => (
            <li key={item.exercicioId} className="linha">
              <span>{item.nome}</span>
              <strong className="andamento">{descrever(item)}</strong>
            </li>
          ))}
        </ul>
        <div className="acoes">
          <Link className="botao" to="/">Voltar ao início</Link>
        </div>
      </main>
    </div>
  );
}
