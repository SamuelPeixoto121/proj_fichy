import { useSessao } from '../hooks/useSessao.jsx';

const OPCOES = [
  { texto: 'Normal', maior: false },
  { texto: 'Maior', maior: true },
];

// Cada botão já aparece no tamanho de letra que ele escolhe.
export default function TamanhoLetra({ ocupado, executar }) {
  const { usuario, mudarLetra } = useSessao();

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
              onClick={() => !escolhida && executar(() => mudarLetra(maior))}
            >
              {escolhida && (
                <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              )}
              {texto}
            </button>
          );
        })}
      </div>
    </section>
  );
}
