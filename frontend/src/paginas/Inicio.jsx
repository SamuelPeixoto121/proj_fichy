import { Link } from 'react-router-dom';
import Menu from '../componentes/Menu.jsx';
import { useSessao } from '../hooks/useSessao.jsx';

// Versão provisória: o treino do dia entra na próxima etapa.
export default function Inicio() {
  const { usuario } = useSessao();

  return (
    <div className="tela">
      <header className="topo">
        <h1>Olá, {usuario.nome}</h1>
      </header>
      <main>
        <p>Monte suas fichas com os exercícios que você faz na academia.</p>
        <div className="acoes">
          <Link className="botao" to="/fichas">Minhas fichas</Link>
          <Link className="botao-secundario" to="/exercicios">Ver exercícios</Link>
        </div>
      </main>
      <Menu />
    </div>
  );
}
