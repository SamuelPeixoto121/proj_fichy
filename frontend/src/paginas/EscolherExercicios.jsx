import ListaExercicios from '../componentes/ListaExercicios.jsx';
import Voltar from '../componentes/Voltar.jsx';
import { contarExercicios } from '../utils/resumoFicha.js';

export default function EscolherExercicios({ itens, aoAlternar, aoTerminar }) {
  const escolhidos = new Set(itens.map((i) => i.exercicioId));

  return (
    <div className="tela">
      <header className="topo">
        <Voltar aoVoltar={aoTerminar} />
        <h1>Escolher exercícios</h1>
      </header>
      <main>
        <ListaExercicios
          acao={(exercicio) => {
            const escolhido = escolhidos.has(exercicio.id);
            return (
              <button
                type="button"
                className="botao-pequeno"
                aria-pressed={escolhido}
                aria-label={`Adicionar ${exercicio.nome}`}
                onClick={() => aoAlternar(exercicio)}
              >
                {escolhido ? '✓ Na ficha' : 'Adicionar'}
              </button>
            );
          }}
        />
        <div className="acoes fixas">
          <button type="button" className="botao" onClick={aoTerminar}>
            {itens.length ? `Pronto, ${contarExercicios(itens.length)}` : 'Voltar para a ficha'}
          </button>
        </div>
      </main>
    </div>
  );
}
