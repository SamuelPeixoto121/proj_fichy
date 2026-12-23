import { useCallback, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Ajuste from '../componentes/Ajuste.jsx';
import AvisoErro from '../componentes/AvisoErro.jsx';
import Campo from '../componentes/Campo.jsx';
import Carregamento from '../componentes/Carregamento.jsx';
import Confirmar from '../componentes/Confirmar.jsx';
import ListaArrastavel, { IconeAlca } from '../componentes/ListaArrastavel.jsx';
import Voltar from '../componentes/Voltar.jsx';
import EscolherExercicios from './EscolherExercicios.jsx';
import { useAcao } from '../hooks/useAcao.js';
import { useBusca } from '../hooks/useBusca.js';
import * as api from '../servicos/api.js';

const FICHA_NOVA = { nome: '', itens: [] };

// Serve para criar (/fichas/nova) e para editar (/fichas/1).
export default function MontarFicha() {
  const { id } = useParams();
  const buscar = useCallback(
    async () => (id === 'nova' ? { ficha: FICHA_NOVA } : api.buscarFicha(id)),
    [id]
  );
  const busca = useBusca(buscar);

  if (busca.dados) return <Editor key={id} ficha={busca.dados.ficha} />;

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/fichas" />
        <h1>Montar ficha</h1>
      </header>
      <main>
        <Carregamento busca={busca} />
      </main>
    </div>
  );
}

function Editor({ ficha }) {
  const navegar = useNavigate();
  const { key: chaveDaTela } = useLocation();
  const escolhendo = useParams()['*'] === 'exercicios';
  const { erro, setErro, ocupado, executar } = useAcao();

  const [nome, setNome] = useState(ficha.nome);
  const [itens, setItens] = useState(ficha.itens);
  const [pergunta, setPergunta] = useState('');

  const endereco = `/fichas/${ficha.id ?? 'nova'}`;
  const mudou = nome !== ficha.nome || itens !== ficha.itens;
  const irParaFichas = () => navegar('/fichas', { replace: true });

  const tirar = (exercicioId) => setItens(itens.filter((i) => i.exercicioId !== exercicioId));
  const ajustar = (exercicioId, mudanca) =>
    setItens(itens.map((i) => (i.exercicioId === exercicioId ? { ...i, ...mudanca } : i)));

  function alternar(exercicio) {
    if (itens.some((i) => i.exercicioId === exercicio.id)) return tirar(exercicio.id);
    const { id, nome: nomeDoExercicio, grupoMuscular } = exercicio;
    setItens([...itens, { exercicioId: id, nome: nomeDoExercicio, grupoMuscular, series: 3, repeticoes: 12 }]);
  }

  function salvar(evento) {
    evento.preventDefault();
    if (!nome.trim()) return setErro('Escreva o nome da ficha.');
    if (itens.length === 0) return setErro('Adicione pelo menos um exercício.');

    const dados = {
      nome,
      itens: itens.map(({ exercicioId, series, repeticoes }) => ({ exercicioId, series, repeticoes })),
    };
    executar(async () => {
      await (ficha.id ? api.editarFicha(ficha.id, dados) : api.criarFicha(dados));
      irParaFichas();
    });
  }

  function apagar() {
    executar(async () => {
      await api.apagarFicha(ficha.id);
      irParaFichas();
    });
  }

  function abrirPergunta(qual) {
    setErro('');
    setPergunta(qual);
  }

  if (escolhendo) {
    return (
      <EscolherExercicios
        itens={itens}
        aoAlternar={alternar}
        aoTerminar={() => {
          setErro('');
          // "default" é quando a pessoa abriu este endereço direto, sem tela anterior.
          if (chaveDaTela === 'default') navegar(endereco, { replace: true });
          else navegar(-1);
        }}
      />
    );
  }

  if (pergunta === 'sair') {
    return (
      <Confirmar
        pergunta="Sair sem salvar?"
        explicacao="O que você mudou nesta ficha vai ser perdido."
        nao="Continuar na ficha"
        sim="Sair sem salvar"
        aoCancelar={() => setPergunta('')}
        aoConfirmar={irParaFichas}
      />
    );
  }

  if (pergunta === 'apagar') {
    return (
      <Confirmar
        pergunta={`Apagar ${ficha.nome}?`}
        explicacao="A ficha vai sair da sua lista. Não dá para desfazer."
        nao="Não, manter a ficha"
        sim={ocupado ? 'Apagando...' : 'Sim, apagar'}
        aoCancelar={() => abrirPergunta('')}
        aoConfirmar={apagar}
        erro={erro}
        ocupado={ocupado}
      />
    );
  }

  return (
    <div className="tela">
      <header className="topo">
        <Voltar aoVoltar={() => (mudou ? abrirPergunta('sair') : irParaFichas())} />
        <h1>{ficha.id ? 'Editar ficha' : 'Montar ficha'}</h1>
      </header>
      <main>
        <form onSubmit={salvar} noValidate>
          <Campo id="nome" rotulo="Nome da ficha" placeholder="Treino A" maxLength={60} autoComplete="off" value={nome} onChange={(e) => setNome(e.target.value)} />

          {itens.length > 1 && (
            <p className="dica-ordem">
              <IconeAlca /> Segure neste sinal e arraste para mudar a ordem.
            </p>
          )}
          {itens.length > 0 && (
            <ListaArrastavel
              itens={itens.map((i) => ({ ...i, id: i.exercicioId }))}
              aoMudar={setItens}
            >
              {(item, alca) => (
                <>
                  <div className="linha">
                    <div className="nome-com-alca">
                      {alca}
                      <h2>{item.nome}</h2>
                    </div>
                    <button type="button" className="botao-pequeno" aria-label={`Tirar ${item.nome}`} onClick={() => tirar(item.exercicioId)}>
                      Tirar
                    </button>
                  </div>
                  <div className="ajustes">
                    <Ajuste rotulo="Séries" de={item.nome} valor={item.series} minimo={1} maximo={10} aoMudar={(series) => ajustar(item.exercicioId, { series })} />
                    <Ajuste rotulo="Repetições" de={item.nome} valor={item.repeticoes} minimo={1} maximo={50} aoMudar={(repeticoes) => ajustar(item.exercicioId, { repeticoes })} />
                  </div>
                </>
              )}
            </ListaArrastavel>
          )}

          <button type="button" className="botao-secundario" onClick={() => navegar(`${endereco}/exercicios`)}>
            Adicionar exercícios
          </button>
          <AvisoErro>{erro}</AvisoErro>
          <div className="acoes">
            <button className="botao" disabled={ocupado}>{ocupado ? 'Salvando...' : 'Salvar ficha'}</button>
            {ficha.id && (
              <button type="button" className="botao-texto" onClick={() => abrirPergunta('apagar')}>Apagar ficha</button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
