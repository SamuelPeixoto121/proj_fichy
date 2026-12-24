import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useSessao } from './useSessao.jsx';
import { desfazerSerie, salvarSerie } from '../servicos/api.js';

const TENTAR_DE_NOVO = 10000;

function ler(chave) {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? {};
  } catch {
    return {};
  }
}

function guardar(chave, fila) {
  try {
    if (Object.keys(fila).length) localStorage.setItem(chave, JSON.stringify(fila));
    else localStorage.removeItem(chave);
  } catch {
    // Sem espaço ou sem permissão: a fila continua só na memória.
  }
}

// Séries do treino. Cada mudança aparece na hora e entra em uma fila guardada no celular.
// Se a internet falhar, a fila espera e é enviada depois.
// As chaves são "exercício/número"; na fila, null quer dizer "desfazer".
export function useSeries(treino) {
  const { expirar } = useSessao();
  const chave = `fichy-series-${treino.id}`;
  const salvas = useRef(null);
  const fila = useRef(null);
  const envio = useRef(null);
  const [, redesenhar] = useReducer((n) => n + 1, 0);
  const [semInternet, setSemInternet] = useState(false);
  const [recusada, setRecusada] = useState('');

  if (!salvas.current) {
    salvas.current = Object.fromEntries(
      treino.itens.flatMap((item) =>
        item.feitas.map(({ numero, cargaKg, repeticoes }) => [`${item.exercicioId}/${numero}`, { cargaKg, repeticoes }]))
    );
    fila.current = ler(chave);
  }

  // Devolve true quando não sobra nada para enviar.
  const enviar = useCallback(() => {
    async function esvaziar() {
      for (;;) {
        const [qual] = Object.keys(fila.current);
        if (!qual) {
          setSemInternet(false);
          return true;
        }

        const serie = fila.current[qual];
        try {
          await (serie ? salvarSerie(treino.id, qual, serie) : desfazerSerie(treino.id, qual));
          if (serie) salvas.current[qual] = serie;
          else delete salvas.current[qual];
        } catch (falha) {
          if (falha.status === 401) {
            expirar();
            return false;
          }
          if (falha.status === 0 || falha.status >= 500) {
            setSemInternet(true);
            return false;
          }
          setRecusada(falha.message);
        }

        // Só tira da fila se a pessoa não mudou a mesma série durante o envio.
        if (fila.current[qual] === serie) delete fila.current[qual];
        guardar(chave, fila.current);
        redesenhar();
      }
    }

    envio.current ??= esvaziar().finally(() => { envio.current = null; });
    return envio.current;
  }, [chave, expirar, treino.id]);

  useEffect(() => {
    enviar();
    const relogio = setInterval(enviar, TENTAR_DE_NOVO);
    window.addEventListener('online', enviar);
    return () => {
      clearInterval(relogio);
      window.removeEventListener('online', enviar);
    };
  }, [enviar]);

  function mudar(qual, serie) {
    fila.current = { ...fila.current, [qual]: serie };
    guardar(chave, fila.current);
    setRecusada('');
    redesenhar();
    enviar();
  }

  const atuais = { ...salvas.current, ...fila.current };
  const feitasDe = (exercicioId) =>
    Object.entries(atuais)
      .map(([qual, serie]) => ({ ...serie, vale: serie !== null, qual, partes: qual.split('/').map(Number) }))
      .filter(({ vale, partes }) => vale && partes[0] === exercicioId)
      .map(({ qual, partes, cargaKg, repeticoes }) => ({ qual, numero: partes[1], cargaKg, repeticoes }))
      .sort((a, b) => a.numero - b.numero);

  return {
    feitasDe,
    salvar: (exercicioId, numero, serie) => mudar(`${exercicioId}/${numero}`, serie),
    desfazer: (qual) => mudar(qual, null),
    enviar,
    semInternet,
    recusada,
  };
}
