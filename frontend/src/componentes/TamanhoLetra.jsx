import Certo from './Certo.jsx';
import { useSessao } from '../hooks/useSessao.jsx';

const OPCOES = [
  { texto: 'Normal', maior: false },
  { texto: 'Maior', maior: true },
];

// Cada botão já aparece no tamanho de letra que ele escolhe.
export default function TamanhoLetra({ ocupado, executar }) {
  const { usuario, mudarPreferencias } = useSessao();

  return (
    <section>
      <h2 id="tamanho-letra">Tamanho da letra</h2>
      <div className="opcoes" role="group" aria-labelledby="tamanho-letra">
        {OPCOES.map(({ texto, maior }) => {
          const escolhida = Boolean(usuario.letraMaior) === maior;
          return (
            <button
              key={texto}
              type="button"
              className={maior ? 'opcao opcao-maior' : 'opcao'}
              aria-pressed={escolhida}
              disabled={ocupado}
              onClick={() => !escolhida && executar(() => mudarPreferencias({ letraMaior: maior }))}
            >
              {escolhida && <Certo />}
              {texto}
            </button>
          );
        })}
      </div>
    </section>
  );
}
