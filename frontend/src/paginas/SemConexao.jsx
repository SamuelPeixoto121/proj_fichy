import { useSessao } from '../hooks/useSessao.jsx';

export default function SemConexao() {
  const { carregar } = useSessao();

  return (
    <div className="tela">
      <header className="topo">
        <h1>Sem conexão</h1>
      </header>
      <main>
        <p>Não foi possível falar com o servidor. Confira sua internet e tente de novo.</p>
        <div className="acoes">
          <button className="botao" onClick={carregar}>Tentar de novo</button>
        </div>
      </main>
    </div>
  );
}
