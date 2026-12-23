import { useId } from 'react';
import Ajuste from './Ajuste.jsx';
import GuiaExercicio from './GuiaExercicio.jsx';
import ImagemExercicio from './ImagemExercicio.jsx';
import { GUIAS } from '../dados/guias.js';

// Fechado, mostra só o nome. Ao tocar, abre com o desenho, os números e a explicação completa.
export default function CartaoExercicio({ item, pegador, aberto, aoAbrir, aoAjustar, aoTirar }) {
  const id = useId();
  const guia = GUIAS[item.nome];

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
            {guia && <ImagemExercicio nome={item.nome} imagem={guia.imagem} />}
            <div className="ajustes">
              <Ajuste rotulo="Séries" de={item.nome} valor={item.series} minimo={1} maximo={10} aoMudar={(series) => aoAjustar({ series })} />
              <Ajuste rotulo="Repetições" de={item.nome} valor={item.repeticoes} minimo={1} maximo={50} aoMudar={(repeticoes) => aoAjustar({ repeticoes })} />
            </div>
            {guia ? <GuiaExercicio guia={guia} /> : <p>{item.instrucoes}</p>}
            <button type="button" className="botao-pequeno" aria-label={`Tirar ${item.nome} da ficha`} onClick={aoTirar}>
              Tirar da ficha
            </button>
          </>
        )}
      </div>
    </>
  );
}
