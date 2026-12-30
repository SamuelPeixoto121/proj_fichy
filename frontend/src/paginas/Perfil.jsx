import { Link, Navigate, useParams } from 'react-router-dom';
import AvisoErro from '../componentes/AvisoErro.jsx';
import CorDoApp from '../componentes/CorDoApp.jsx';
import Menu from '../componentes/Menu.jsx';
import TamanhoLetra from '../componentes/TamanhoLetra.jsx';
import Voltar from '../componentes/Voltar.jsx';
import { useAcao } from '../hooks/useAcao.js';
import { useSessao } from '../hooks/useSessao.jsx';

// Configuração nova: basta mais um item aqui. A chave é o endereço: /perfil/cor
const CONFIGURACOES = {
  cor: {
    titulo: 'Cor do app',
    ajuda: 'Toque na cor que você quer usar.',
    valor: (usuario) => usuario.cor,
    desenho: <path d="M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z" />,
    Opcoes: CorDoApp,
  },
  letra: {
    titulo: 'Tamanho da letra',
    ajuda: 'Toque no tamanho que fica melhor para você ler.',
    valor: (usuario) => (usuario.letraMaior ? 'maior' : 'normal'),
    desenho: <path d="M3 19L9 5l6 14M5 14.5h8M15 19l3-7 3 7M16 17h4" />,
    Opcoes: TamanhoLetra,
  },
};

// Cuida da lista (/perfil) e de cada configuração aberta (/perfil/cor).
export default function Perfil() {
  const parte = useParams()['*'];

  if (!parte) return <Lista />;
  if (!Object.hasOwn(CONFIGURACOES, parte)) return <Navigate to="/perfil" replace />;
  return <Configuracao key={parte} {...CONFIGURACOES[parte]} />;
}

function Lista() {
  const { usuario, sair } = useSessao();
  const { erro, ocupado, executar } = useAcao();

  return (
    <div className="tela">
      <header className="topo">
        <h1>{usuario.nome}</h1>
        <p className="quebrar">{usuario.email}</p>
      </header>
      <main className="perfil">
        <section>
          <h2 className="grupo-titulo">Configurações</h2>
          <div className="grupo">
            {Object.entries(CONFIGURACOES).map(([parte, { titulo, valor, desenho }]) => (
              <Link key={parte} className="item" to={`/perfil/${parte}`}>
                <Desenho>{desenho}</Desenho>
                <span>
                  {titulo} <small>{valor(usuario)}</small>
                </span>
                <Desenho><path d="M9 5l7 7-7 7" /></Desenho>
              </Link>
            ))}
          </div>
        </section>
        <section>
          <h2 className="grupo-titulo">Conta</h2>
          <div className="grupo">
            <button type="button" className="item" disabled={ocupado} onClick={() => executar(sair)}>
              <Desenho><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" /></Desenho>
              <span>Sair da conta</span>
            </button>
          </div>
        </section>
        <AvisoErro>{erro}</AvisoErro>
      </main>
      <Menu />
    </div>
  );
}

function Configuracao({ titulo, ajuda, Opcoes }) {
  const { erro, ocupado, executar } = useAcao();

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/perfil" />
        <h1>{titulo}</h1>
      </header>
      <main>
        <p>{ajuda}</p>
        <Opcoes titulo={titulo} ocupado={ocupado} executar={executar} />
        <AvisoErro>{erro}</AvisoErro>
      </main>
      <Menu />
    </div>
  );
}

function Desenho({ children }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}
