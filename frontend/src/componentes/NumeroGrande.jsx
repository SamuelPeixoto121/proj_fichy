import { useId, useRef, useState } from 'react';
import { deslizar } from '../utils/movimento.js';

const escrever = (numero) => String(numero).replace('.', ',');

// Número grande com − e +. Também dá para tocar nele e digitar.
export default function NumeroGrande({ rotulo, valor, minimo, maximo, decimal = false, aoMudar }) {
  const id = useId();
  const campo = useRef(null);
  const [rascunho, setRascunho] = useState(null);
  const formato = decimal ? /^\d{0,3}([.,]\d?)?$/ : /^\d{0,3}$/;
  const nome = rotulo.split(' ')[0].toLowerCase();
  const dentro = (numero) => numero >= minimo && numero <= maximo;

  function digitar(evento) {
    const texto = evento.target.value;
    if (!formato.test(texto)) return;
    setRascunho(texto);

    const numero = parseFloat(texto.replace(',', '.'));
    if (dentro(numero)) aoMudar(numero);
  }

  function somar(quanto) {
    setRascunho(null);
    aoMudar(Math.min(Math.max(valor + quanto, minimo), maximo));
    deslizar(campo.current, quanto);
  }

  return (
    <div className="numero-grande">
      <label htmlFor={id} className="apoio">{rotulo}</label>
      <div>
        <button type="button" aria-label={`Diminuir ${nome}`} disabled={valor <= minimo} onClick={() => somar(-1)}>−</button>
        <input
          ref={campo}
          id={id}
          type="text"
          inputMode={decimal ? 'decimal' : 'numeric'}
          autoComplete="off"
          value={rascunho ?? escrever(valor)}
          onChange={digitar}
          onFocus={(evento) => evento.target.select()}
          onBlur={() => setRascunho(null)}
        />
        <button type="button" aria-label={`Aumentar ${nome}`} disabled={valor >= maximo} onClick={() => somar(1)}>+</button>
      </div>
    </div>
  );
}
