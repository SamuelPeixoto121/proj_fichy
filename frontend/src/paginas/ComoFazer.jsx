import GuiaExercicio from '../componentes/GuiaExercicio.jsx';
import ImagemExercicio from '../componentes/ImagemExercicio.jsx';
import Voltar from '../componentes/Voltar.jsx';
import { GUIAS } from '../dados/guias.js';

export default function ComoFazer({ item, aoVoltar }) {
  const guia = GUIAS[item.nome];

  return (
    <div className="tela">
      <header className="topo">
        <Voltar aoVoltar={aoVoltar} />
        <h1>{item.nome}</h1>
      </header>
      <main>
        {guia && <ImagemExercicio nome={item.nome} imagem={guia.imagem} />}
        {guia ? <GuiaExercicio guia={guia} /> : <p>{item.instrucoes}</p>}
        <div className="acoes fixas">
          <button type="button" className="botao" onClick={aoVoltar}>Voltar para o treino</button>
        </div>
      </main>
    </div>
  );
}
