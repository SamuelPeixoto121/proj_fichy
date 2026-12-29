import Certo from './Certo.jsx';
import { useSessao } from '../hooks/useSessao.jsx';

// Os mesmos nomes da API. O tom de cada uma fica no começo do styles.css.
const CORES = ['amarelo', 'laranja', 'vermelho', 'rosa', 'azul', 'verde'];

export default function CorDoApp({ ocupado, executar }) {
  const { usuario, mudarPreferencias } = useSessao();

  return (
    <section>
      <h2 id="cor-do-app">Cor do app</h2>
      <p className="apoio">Toque na cor que você quer usar.</p>
      <div className="cores" role="group" aria-labelledby="cor-do-app">
        {CORES.map((cor) => {
          const escolhida = usuario.cor === cor;
          return (
            <button
              key={cor}
              type="button"
              className="cor"
              data-cor={cor}
              aria-pressed={escolhida}
              disabled={ocupado}
              onClick={() => !escolhida && executar(() => mudarPreferencias({ cor }))}
            >
              {escolhida && <Certo />}
              {cor}
            </button>
          );
        })}
      </div>
    </section>
  );
}
