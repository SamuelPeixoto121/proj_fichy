import AvisoErro from '../componentes/AvisoErro.jsx';
import CorDoApp from '../componentes/CorDoApp.jsx';
import Menu from '../componentes/Menu.jsx';
import TamanhoLetra from '../componentes/TamanhoLetra.jsx';
import { useAcao } from '../hooks/useAcao.js';
import { useSessao } from '../hooks/useSessao.jsx';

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
        <CorDoApp ocupado={ocupado} executar={executar} />
        <TamanhoLetra ocupado={ocupado} executar={executar} />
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
