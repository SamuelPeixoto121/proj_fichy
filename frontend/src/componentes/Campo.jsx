export default function Campo({ id, rotulo, dica, ...resto }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {dica && <span id={`${id}-dica`} className="apoio">{dica}</span>}
      <input id={id} name={id} aria-describedby={dica ? `${id}-dica` : undefined} {...resto} />
    </div>
  );
}
