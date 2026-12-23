import ListaExercicios from '../componentes/ListaExercicios.jsx';
import Voltar from '../componentes/Voltar.jsx';

export default function Exercicios() {
  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/" />
        <h1>Exercícios</h1>
      </header>
      <main>
        <ListaExercicios />
      </main>
    </div>
  );
}
