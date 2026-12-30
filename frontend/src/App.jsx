import { useLayoutEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useSessao } from './hooks/useSessao.jsx';
import Entrar from './paginas/Entrar.jsx';
import CriarConta from './paginas/CriarConta.jsx';
import Historico from './paginas/Historico.jsx';
import Inicio from './paginas/Inicio.jsx';
import EscolherTreino from './paginas/EscolherTreino.jsx';
import Exercicios from './paginas/Exercicios.jsx';
import Fichas from './paginas/Fichas.jsx';
import MontarFicha from './paginas/MontarFicha.jsx';
import Perfil from './paginas/Perfil.jsx';
import SemConexao from './paginas/SemConexao.jsx';
import Treino from './paginas/Treino.jsx';

function SoLogado() {
  const { usuario } = useSessao();
  return usuario ? <Outlet /> : <Navigate to="/entrar" replace />;
}

function SoVisitante() {
  const { usuario } = useSessao();
  return usuario ? <Navigate to="/" replace /> : <Outlet />;
}

export default function App() {
  const { situacao } = useSessao();
  const { pathname } = useLocation();

  // Toda tela abre do começo, mesmo se a anterior estava rolada.
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [pathname]);

  if (situacao === 'carregando') {
    return <p className="carregando" role="status">Carregando...</p>;
  }
  if (situacao === 'sem-conexao') return <SemConexao />;

  return (
    <Routes>
      <Route element={<SoVisitante />}>
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/criar-conta" element={<CriarConta />} />
      </Route>
      <Route element={<SoLogado />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/exercicios" element={<Exercicios />} />
        <Route path="/fichas" element={<Fichas />} />
        <Route path="/fichas/:id/*" element={<MontarFicha />} />
        <Route path="/escolher-treino" element={<EscolherTreino />} />
        <Route path="/treino/:id/*" element={<Treino />} />
        <Route path="/historico/*" element={<Historico />} />
        <Route path="/perfil/*" element={<Perfil />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
