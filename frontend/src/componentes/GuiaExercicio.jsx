const TEXTOS = [
  ['O que treina', 'treina'],
  ['O que usar', 'usar'],
  ['Como segurar', 'segurar'],
  ['Para onde vai', 'direcao'],
];

export default function GuiaExercicio({ guia }) {
  return (
    <div className="guia">
      {TEXTOS.map(([titulo, campo]) => (
        <section key={campo}>
          <h2>{titulo}</h2>
          <p>{guia[campo]}</p>
        </section>
      ))}
      <section>
        <h2>Antes de começar</h2>
        <ul>{guia.preparo.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
      <section>
        <h2>Passo a passo</h2>
        <ol>{guia.passos.map((t) => <li key={t}>{t}</li>)}</ol>
      </section>
      <section>
        <h2>Respiração</h2>
        <p>{guia.respirar}</p>
      </section>
      <section className="cuidados">
        <h2>Cuidados</h2>
        <ul>{guia.cuidados.map((t) => <li key={t}>{t}</li>)}</ul>
        <p>
          Comece com pouco peso. Se sentir dor forte, tontura ou falta de ar, pare e peça ajuda.
          Na primeira vez, peça para alguém da academia conferir seu movimento.
        </p>
      </section>
    </div>
  );
}
