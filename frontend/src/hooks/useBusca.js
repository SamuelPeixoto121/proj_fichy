import { useCallback, useEffect, useState } from 'react';
import { useSessao } from './useSessao.jsx';

// Busca dados da API ao abrir a tela. "buscar" precisa ser uma função fixa, como as de api.js.
export function useBusca(buscar) {
  const { expirar } = useSessao();
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setErro('');
    try {
      setDados(await buscar());
    } catch (falha) {
      if (falha.status === 401) expirar();
      else setErro(falha.message);
    }
  }, [buscar, expirar]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { dados, erro, carregar };
}
