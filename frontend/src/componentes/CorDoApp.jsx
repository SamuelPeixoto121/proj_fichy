import Certo from './Certo.jsx';
import { useSessao } from '../hooks/useSessao.jsx';

// Os mesmos nomes da API. O tom de cada uma fica no começo do styles.css.
const CORES = ['amarelo', 'laranja', 'vermelho', 'rosa', 'azul', 'verde'];

export default function CorDoApp({ titulo, ocupado, executar }) {
  const { usuario, mudarPreferencias } = useSessao();

  return (
    <div className="cores" role="group" aria-label={titulo}>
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
  );
}
