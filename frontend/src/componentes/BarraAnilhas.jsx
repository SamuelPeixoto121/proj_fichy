// Barra de supino: cada par de anilhas pintado é uma etapa feita (até 3).
export default function BarraAnilhas({ feitas, total = 3, descricao }) {
  const acessivel = descricao ? { role: 'img', 'aria-label': descricao } : { 'aria-hidden': true };

  return (
    <svg className="barra" viewBox="0 0 326 92" {...acessivel}>
      <rect className="barra-ferro" x="0" y="42" width="326" height="8" rx="4" />
      <rect className="barra-ferro" x="92" y="36" width="10" height="20" rx="2" />
      <rect className="barra-ferro" x="224" y="36" width="10" height="20" rx="2" />
      {Array.from({ length: total }, (_, i) => {
        const altura = 88 - i * 14;
        return [74 - i * 22, 236 + i * 22].map((x) => (
          <rect
            key={x}
            className={i < feitas ? 'anilha feita' : 'anilha'}
            x={x}
            y={46 - altura / 2}
            width="16"
            height={altura}
            rx="5"
          />
        ));
      })}
    </svg>
  );
}
