import Voltar from '../componentes/Voltar.jsx';

// Para mudar a ordem na hora, por exemplo quando o aparelho está ocupado.
export default function ExerciciosDoTreino({ itens, atual, aoVoltar, aoEscolher, aoTerminar }) {
  return (
    <div className="tela">
      <header className="topo">
        <Voltar aoVoltar={aoVoltar} />
        <h1>Exercícios de hoje</h1>
      </header>
      <main>
        <p className="apoio">Aparelho ocupado? Toque em outro exercício e volte neste depois.</p>
        <ul className="cartoes">
          {itens.map((item) => {
            const pronto = item.feitas.length >= item.series;
            return (
              <li key={item.exercicioId}>
                <button
                  type="button"
                  className="cartao-corpo cartao-topo"
                  aria-current={item === atual ? 'step' : undefined}
                  onClick={() => aoEscolher(item.exercicioId)}
                >
                  <span>{item.nome}</span>
                  <span className="andamento">{pronto ? '✓ Feito' : `${item.feitas.length} de ${item.series}`}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="acoes">
          <button type="button" className="botao-secundario" onClick={aoTerminar}>Terminar treino</button>
        </div>
      </main>
    </div>
  );
}
