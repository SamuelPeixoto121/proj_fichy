import { Link } from 'react-router-dom';
import AvisoErro from '../componentes/AvisoErro.jsx';
import Campo from '../componentes/Campo.jsx';
import CampoSenha from '../componentes/CampoSenha.jsx';
import Voltar from '../componentes/Voltar.jsx';
import { useEnvio } from '../hooks/useEnvio.js';
import { useSessao } from '../hooks/useSessao.jsx';
import { validarCadastro } from '../utils/validarConta.js';

export default function CriarConta() {
  const { cadastrar } = useSessao();
  const { erro, enviando, aoEnviar } = useEnvio({ validar: validarCadastro, enviar: cadastrar });

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/entrar" />
        <h1>Criar conta</h1>
      </header>
      <main>
        <form onSubmit={aoEnviar} noValidate>
          <Campo id="nome" rotulo="Seu nome" autoComplete="name" maxLength={100} placeholder="Como quer ser chamado" />
          <Campo id="email" rotulo="Seu e-mail" type="email" autoComplete="email" maxLength={150} placeholder="nome@exemplo.com" />
          <CampoSenha rotulo="Crie uma senha" dica="Use pelo menos 8 letras ou números." autoComplete="new-password" />
          <AvisoErro>{erro}</AvisoErro>
          <div className="acoes">
            <button className="botao" disabled={enviando}>{enviando ? 'Criando...' : 'Criar minha conta'}</button>
            <Link className="botao-secundario" to="/entrar">Já tenho conta</Link>
          </div>
        </form>
      </main>
    </div>
  );
}
