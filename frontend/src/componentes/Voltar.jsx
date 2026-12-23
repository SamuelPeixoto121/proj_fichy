import { Link } from 'react-router-dom';

export default function Voltar({ para }) {
  return (
    <Link className="voltar" to={para}>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      Voltar
    </Link>
  );
}
