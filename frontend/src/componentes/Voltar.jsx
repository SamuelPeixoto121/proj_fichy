import { Link } from 'react-router-dom';

// Com "para", leva a uma tela. Com "aoVoltar", a própria tela decide o que fazer.
export default function Voltar({ para, aoVoltar, texto = 'Voltar' }) {
  const conteudo = (
    <>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      {texto}
    </>
  );

  if (aoVoltar) return <button type="button" className="voltar" onClick={aoVoltar}>{conteudo}</button>;
  return <Link className="voltar" to={para}>{conteudo}</Link>;
}
