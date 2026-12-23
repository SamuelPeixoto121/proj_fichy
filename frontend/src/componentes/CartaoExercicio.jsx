import { useId } from 'react';
import Ajuste from './Ajuste.jsx';
import DesenhoExercicio from './DesenhoExercicio.jsx';

// Fechado, mostra só o nome. Ao tocar, abre com o desenho, a explicação e os números.
export default function CartaoExercicio({ item, pegador, aberto, aoAbrir, aoAjustar, aoTirar }) {
  const id = useId();

  return (
    <>
      <button type="button" className="cartao-topo" aria-expanded={aberto} aria-controls={id} {...pegador} onClick={aoAbrir}>
        <span>{item.nome}</span>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 9l7 7 7-7" />
        </svg>
      </button>
      <div id={id} className="cartao-detalhes" hidden={!aberto}>
        {aberto && (
          <>
            <DesenhoExercicio nome={item.nome} />
            <div>
              <h2>Como fazer</h2>
              <p>{item.instrucoes}</p>
            </div>
            <div className="ajustes">
              <Ajuste rotulo="Séries" de={item.nome} valor={item.series} minimo={1} maximo={10} aoMudar={(series) => aoAjustar({ series })} />
              <Ajuste rotulo="Repetições" de={item.nome} valor={item.repeticoes} minimo={1} maximo={50} aoMudar={(repeticoes) => aoAjustar({ repeticoes })} />
            </div>
            <button type="button" className="botao-pequeno" aria-label={`Tirar ${item.nome} da ficha`} onClick={aoTirar}>
              Tirar da ficha
            </button>
          </>
        )}
      </div>
    </>
  );
}
