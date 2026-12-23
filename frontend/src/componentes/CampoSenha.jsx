import { useState } from 'react';
import Campo from './Campo.jsx';

export default function CampoSenha(props) {
  const [visivel, setVisivel] = useState(false);

  return (
    <>
      <Campo {...props} id="senha" type={visivel ? 'text' : 'password'} placeholder="Digite a senha" />
      <label className="marcar">
        <input type="checkbox" checked={visivel} onChange={() => setVisivel(!visivel)} />
        Mostrar senha
      </label>
    </>
  );
}
