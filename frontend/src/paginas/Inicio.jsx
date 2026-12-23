import { useState } from 'react';
import AvisoErro from '../componentes/AvisoErro.jsx';
import { useSessao } from '../hooks/useSessao.jsx';

// Versão provisória: as fichas e o treino do dia entram nas próximas etapas.
export default function Inicio() {
  const { usuario, sair } = useSessao();
  const [erro, setErro] = useState('');

  return (
    <div className="tela">
      <header className="topo">
        <h1>Olá, {usuario.nome}</h1>
      </header>
      <main>
        <p>Sua conta está pronta. Em breve, suas fichas de treino vão aparecer aqui.</p>
        <AvisoErro>{erro}</AvisoErro>
        <div className="acoes">
          <button className="botao-secundario" onClick={() => sair().catch((falha) => setErro(falha.message))}>
            Sair da conta
          </button>
        </div>
      </main>
    </div>
  );
}
