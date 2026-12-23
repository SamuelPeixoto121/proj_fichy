import { useState } from 'react';

// Cuida do que todo formulário precisa: conferir, enviar e mostrar o erro.
export function useEnvio({ validar, enviar }) {
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar(evento) {
    evento.preventDefault();
    if (enviando) return;

    const dados = Object.fromEntries(new FormData(evento.currentTarget));
    const problema = validar(dados);
    setErro(problema);
    if (problema) return;

    setEnviando(true);
    try {
      await enviar(dados);
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEnviando(false);
    }
  }

  return { erro, enviando, aoEnviar };
}
