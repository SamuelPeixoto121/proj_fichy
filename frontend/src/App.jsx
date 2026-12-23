import { useEffect, useState } from 'react';

export default function App() {
  const [situacao, setSituacao] = useState('Conectando...');

  useEffect(() => {
    fetch('/api/saude')
      .then((resposta) => {
        if (!resposta.ok) throw new Error();
        return resposta.json();
      })
      .then(() => setSituacao('Servidor ligado'))
      .catch(() => setSituacao('Servidor desligado'));
  }, []);

  return (
    <main>
      <h1>Fichy</h1>
      <p>Seu treino, sem complicação.</p>
      <p role="status">{situacao}</p>
    </main>
  );
}
