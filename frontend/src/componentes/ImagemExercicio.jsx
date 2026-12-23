import { useEffect, useState } from 'react';

const VISTAS = ['Movimento', 'Começo', 'Fim'];
const TROCA = 1400;

const pediuMenosMovimento = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Alterna o começo e o fim do exercício, ou para em um deles.
export default function ImagemExercicio({ nome, imagem }) {
  const [vista, setVista] = useState(() => (pediuMenosMovimento() ? 'Começo' : 'Movimento'));
  const [quadro, setQuadro] = useState(0);

  useEffect(() => {
    if (vista !== 'Movimento') return undefined;
    const relogio = setInterval(() => setQuadro((q) => 1 - q), TROCA);
    return () => clearInterval(relogio);
  }, [vista]);

  const atual = vista === 'Movimento' ? quadro : VISTAS.indexOf(vista) - 1;
  const [arquivo, tipo] = imagem.split('.');

  return (
    <div>
      <div className="figura" role="img" aria-label={`Desenho de uma pessoa fazendo ${nome}`}>
        {[0, 1].map((i) => (
          <img key={i} src={`/exercicios/${arquivo}-${i + 1}.${tipo}`} alt="" draggable="false" className={i === atual ? 'visivel' : undefined} />
        ))}
      </div>
      <div className="vistas" role="group" aria-label="O que mostrar no desenho">
        {VISTAS.map((v) => (
          <button key={v} type="button" className="filtro" aria-pressed={v === vista} onClick={() => setVista(v)}>{v}</button>
        ))}
      </div>
    </div>
  );
}
