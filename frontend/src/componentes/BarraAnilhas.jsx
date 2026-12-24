// Barra de supino: cada par de anilhas pintado é uma etapa feita.
// Com muitas etapas, as anilhas ficam mais finas para caberem todas.
export default function BarraAnilhas({ feitas, total = 3, descricao }) {
  const acessivel = descricao ? { role: 'img', 'aria-label': descricao } : { 'aria-hidden': true };
  const passo = Math.min(22, 80 / total);
  const largura = Math.min(16, passo - 3);
  const queda = Math.min(14, 50 / total);

  return (
    <svg className="barra" viewBox="0 0 326 92" {...acessivel}>
      <rect className="barra-ferro" x="0" y="42" width="326" height="8" rx="4" />
      <rect className="barra-ferro" x="92" y="36" width="10" height="20" rx="2" />
      <rect className="barra-ferro" x="224" y="36" width="10" height="20" rx="2" />
      {Array.from({ length: total }, (_, i) => {
        const altura = 88 - i * queda;
        return [90 - largura - i * passo, 236 + i * passo].map((x) => (
          <rect
            key={x}
            className={i < feitas ? 'anilha feita' : 'anilha'}
            x={x}
            y={46 - altura / 2}
            width={largura}
            height={altura}
            rx={Math.min(5, largura / 2)}
          />
        ));
      })}
    </svg>
  );
}
