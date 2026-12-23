import AvisoErro from '../componentes/AvisoErro.jsx';
import Menu from '../componentes/Menu.jsx';
import { useAcao } from '../hooks/useAcao.js';
import { useSessao } from '../hooks/useSessao.jsx';

// A cor do app e o tamanho da letra entram aqui na etapa 7.
export default function Perfil() {
  const { usuario, sair } = useSessao();
  const { erro, ocupado, executar } = useAcao();

  return (
    <div className="tela">
      <header className="topo">
        <h1>{usuario.nome}</h1>
        <p className="quebrar">{usuario.email}</p>
      </header>
      <main>
        <AvisoErro>{erro}</AvisoErro>
        <div className="acoes">
          <button type="button" className="botao-secundario" disabled={ocupado} onClick={() => executar(sair)}>
            Sair da conta
          </button>
        </div>
      </main>
      <Menu />
    </div>
  );
}
