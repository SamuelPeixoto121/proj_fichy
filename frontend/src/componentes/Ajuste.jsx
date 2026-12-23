// Número com botões − e +, para não precisar do teclado.
export default function Ajuste({ rotulo, de, valor, minimo, maximo, aoMudar }) {
  return (
    <div className="ajuste" role="group" aria-label={`${rotulo} de ${de}`}>
      <span className="apoio">{rotulo}</span>
      <div>
        <button type="button" aria-label={`Diminuir ${rotulo.toLowerCase()}`} disabled={valor <= minimo} onClick={() => aoMudar(valor - 1)}>−</button>
        <output>{valor}</output>
        <button type="button" aria-label={`Aumentar ${rotulo.toLowerCase()}`} disabled={valor >= maximo} onClick={() => aoMudar(valor + 1)}>+</button>
      </div>
    </div>
  );
}
