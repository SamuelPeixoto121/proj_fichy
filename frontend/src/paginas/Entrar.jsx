import { Link } from 'react-router-dom';
import AvisoErro from '../componentes/AvisoErro.jsx';
import BarraAnilhas from '../componentes/BarraAnilhas.jsx';
import Campo from '../componentes/Campo.jsx';
import CampoSenha from '../componentes/CampoSenha.jsx';
import { useEnvio } from '../hooks/useEnvio.js';
import { useSessao } from '../hooks/useSessao.jsx';
import { validarLogin } from '../utils/validarConta.js';

export default function Entrar() {
  const { entrar } = useSessao();
  const { erro, enviando, aoEnviar } = useEnvio({ validar: validarLogin, enviar: entrar });

  return (
    <div className="tela">
      <header className="topo">
        <BarraAnilhas feitas={3} />
        <p className="marca">Fichy</p>
        <p>Seu treino, sem complicação.</p>
      </header>
      <main>
        <h1 className="titulo">Entrar</h1>
        <form onSubmit={aoEnviar} noValidate>
          <Campo id="email" rotulo="Seu e-mail" type="email" autoComplete="email" placeholder="nome@exemplo.com" />
          <CampoSenha rotulo="Sua senha" autoComplete="current-password" />
          <AvisoErro>{erro}</AvisoErro>
          <div className="acoes">
            <button className="botao" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
            <Link className="botao-secundario" to="/criar-conta">Criar minha conta</Link>
          </div>
        </form>
      </main>
    </div>
  );
}
