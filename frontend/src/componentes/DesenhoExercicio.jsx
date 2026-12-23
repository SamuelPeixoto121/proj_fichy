import { useMemo } from 'react';
import { quadrosDo } from '../utils/poses.js';

const DURACAO = '3s';
const n = (valor) => Math.round(valor * 10) / 10;
const caminho = (pontos) => `M${pontos.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`;

const semMovimento = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Um atributo que muda ao longo dos quadros. Se não muda, não anima.
function Animar({ atributo, valores }) {
  if (valores.every((v) => v === valores[0])) return null;
  return <animate attributeName={atributo} values={valores.join(';')} dur={DURACAO} repeatCount="indefinite" />;
}

function Traco({ className, quadros, parado }) {
  const valores = quadros.map(caminho);
  return (
    <path className={className} d={valores[parado]}>
      {!parado && <Animar atributo="d" valores={valores} />}
    </path>
  );
}

function Bola({ className, centros, raio, parado }) {
  const xs = centros.map(([x]) => n(x));
  const ys = centros.map(([, y]) => n(y));
  return (
    <circle className={className} cx={xs[parado]} cy={ys[parado]} r={raio}>
      {!parado && <Animar atributo="cx" valores={xs} />}
      {!parado && <Animar atributo="cy" valores={ys} />}
    </circle>
  );
}

// Boneco fazendo o movimento. Quem pediu menos animação no aparelho vê a posição final parada.
export default function DesenhoExercicio({ nome }) {
  const quadros = useMemo(() => quadrosDo(nome), [nome]);
  if (!quadros) return null;

  const parado = semMovimento() ? (quadros.length - 1) / 2 : 0;
  const base = quadros[0];
  const partes = (lista, desenhar) => (base[lista] ?? []).map((_, i) => desenhar(quadros.map((q) => q[lista][i]), i));
  const traco = (className) => (pontos, i) => <Traco key={i} className={className} quadros={pontos} parado={parado} />;
  const bola = (pesos, i) => <Bola key={i} className="d-peso" centros={pesos.map((p) => p.centro)} raio={pesos[0].raio} parado={parado} />;

  return (
    <svg className="desenho" viewBox="0 -14 320 218" role="img" aria-label={`Desenho de uma pessoa fazendo ${nome}`}>
      <path className="d-chao" d="M20 193H300" />
      {partes('aparelho', (itens, i) => (itens[0].caixa
        ? <rect key={i} className="d-caixa" x={itens[0].caixa[0]} y={itens[0].caixa[1]} width={itens[0].caixa[2]} height={itens[0].caixa[3]} />
        : <Traco key={i} className={itens[0].tipo === 'fio' ? 'd-fio' : 'd-aparelho'} quadros={itens.map((a) => a.pontos)} parado={parado} />))}
      {partes('fundo', traco('d-membro d-fundo'))}
      {partes('pernas', traco('d-membro'))}
      {base.tronco && <Traco className="d-tronco" quadros={quadros.map((q) => q.tronco)} parado={parado} />}
      {base.ombros && <Traco className="d-tronco" quadros={quadros.map((q) => q.ombros)} parado={parado} />}
      <Bola className="d-cabeca" centros={quadros.map((q) => q.cabeca)} raio={14} parado={parado} />
      {partes('barras', traco('d-contorno'))}
      {partes('barras', traco('d-barra'))}
      {partes('pesos', bola)}
      {partes('halteres', (h, i) => <Traco key={i} className="d-contorno d-halter" quadros={h.map((x) => x.pontos)} parado={parado} />)}
      {partes('halteres', (h, i) => <Traco key={i} className="d-barra d-halter" quadros={h.map((x) => x.pontos)} parado={parado} />)}
      {partes('bracos', traco('d-borda'))}
      {partes('bracos', traco('d-membro'))}
      {partes('pegas', bola)}
    </svg>
  );
}
