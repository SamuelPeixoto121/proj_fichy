import AvisoErro from './AvisoErro.jsx';

// Aparece enquanto os dados não chegam ou quando a busca falha.
export default function Carregamento({ busca }) {
  return (
    <>
      <AvisoErro>{busca.erro}</AvisoErro>
      {busca.erro
        ? <button type="button" className="botao" onClick={busca.carregar}>Tentar de novo</button>
        : <p role="status">Carregando...</p>}
    </>
  );
}
