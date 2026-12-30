import { NavLink } from 'react-router-dom';

const ITENS = [
  { para: '/', texto: 'Início', desenho: <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" /> },
  { para: '/fichas', texto: 'Fichas', desenho: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /> },
  { para: '/historico', texto: 'Histórico', desenho: <path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4" /> },
  { para: '/perfil', texto: 'Perfil', desenho: <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 15-5 16 0" /> },
];

export default function Menu() {
  return (
    <nav className="menu" aria-label="Menu">
      {ITENS.map(({ para, texto, desenho }) => (
        <NavLink key={para} to={para} end={para === '/'}>
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {desenho}
          </svg>
          {texto}
        </NavLink>
      ))}
    </nav>
  );
}
