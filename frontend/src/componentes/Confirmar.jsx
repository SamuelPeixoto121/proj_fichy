import AvisoErro from './AvisoErro.jsx';

// Pergunta em tela cheia, para ninguém apagar ou perder algo sem querer.
export default function Confirmar({ pergunta, explicacao, sim, nao, aoConfirmar, aoCancelar, erro, ocupado }) {
  return (
    <div className="tela">
      <header className="topo">
        <h1>{pergunta}</h1>
      </header>
      <main>
        <p>{explicacao}</p>
        <AvisoErro>{erro}</AvisoErro>
        <div className="acoes">
          <button type="button" className="botao" autoFocus onClick={aoCancelar}>{nao}</button>
          <button type="button" className="botao-secundario" disabled={ocupado} onClick={aoConfirmar}>{sim}</button>
        </div>
      </main>
    </div>
  );
}
