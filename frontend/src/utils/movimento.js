// Os botões que afundam ao toque. O cartão de exercício fica de fora: ele já tem a animação de arrastar.
const BOTOES = 'button:not(.cartao-topo), a.botao, a.botao-secundario, a.botao-texto, a.voltar, a.item';
const TEMPO_MINIMO = 120;

export const pediuMenosMovimento = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Marca o botão tocado com "data-apertado"; a animação fica no fim do styles.css.
// Mesmo em um toque muito rápido, ele fica apertado o bastante para dar para ver.
export function ligarToque() {
  function apertar({ target }) {
    const botao = target.closest?.(BOTOES);
    if (!botao || botao.disabled) return;

    const inicio = Date.now();
    botao.setAttribute('data-apertado', '');

    function soltar() {
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', soltar);
      setTimeout(() => botao.removeAttribute('data-apertado'), TEMPO_MINIMO - (Date.now() - inicio));
    }
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
  }

  document.addEventListener('pointerdown', apertar);
  return () => document.removeEventListener('pointerdown', apertar);
}

// O número desliza para cima ao aumentar e para baixo ao diminuir.
export function deslizar(elemento, quanto) {
  if (pediuMenosMovimento()) return;
  elemento?.animate?.(
    [{ transform: `translateY(${quanto > 0 ? 10 : -10}px)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }],
    { duration: 260, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.2)' }
  );
}
