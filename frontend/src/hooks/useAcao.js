import { useState } from 'react';
import { useSessao } from './useSessao.jsx';

// Para botões que falam com a API: evita clique duplo e mostra o erro.
export function useAcao() {
  const { expirar } = useSessao();
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function executar(acao) {
    if (ocupado) return;
    setErro('');
    setOcupado(true);
    try {
      await acao();
    } catch (falha) {
      if (falha.status === 401) expirar();
      else setErro(falha.message);
    } finally {
      setOcupado(false);
    }
  }

  return { erro, setErro, ocupado, executar };
}
