import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import AvisoErro from '../componentes/AvisoErro.jsx';
import BarraAnilhas from '../componentes/BarraAnilhas.jsx';
import Confirmar from '../componentes/Confirmar.jsx';
import NumeroGrande from '../componentes/NumeroGrande.jsx';
import Voltar from '../componentes/Voltar.jsx';
import ComoFazer from './ComoFazer.jsx';
import ExerciciosDoTreino from './ExerciciosDoTreino.jsx';
import { useAcao } from '../hooks/useAcao.js';
import { useSeries } from '../hooks/useSeries.js';
import { finalizarTreino } from '../servicos/api.js';
import { escreverCarga, plural } from '../utils/treino.js';

const SEM_ENVIO = 'Ainda há séries guardadas só no celular. Espere a internet voltar e toque de novo.';

export default function Treinando({ treino, aoTerminar }) {
  const navegar = useNavigate();
  const { key: chaveDaTela } = useLocation();
  const parte = useParams()['*'];
  const series = useSeries(treino);
  const { erro, ocupado, executar } = useAcao();

  const itens = treino.itens.map((item) => ({ ...item, feitas: series.feitasDe(item.exercicioId) }));
  const faltando = itens.filter((i) => i.feitas.length < i.series);

  const [escolhido, setEscolhido] = useState(faltando[0]?.exercicioId);
  const [ajuste, setAjuste] = useState({});
  const [ultima, setUltima] = useState(null);
  const [perguntando, setPerguntando] = useState(false);

  const endereco = `/treino/${treino.id}`;
  const atual = itens.find((i) => i.exercicioId === escolhido) ?? itens[0];
  const completo = faltando.length === 0;
  const exercicioPronto = atual.feitas.length >= atual.series;

  // Próxima série: a primeira que falta (pode ser do meio, se a pessoa desfez).
  const numero = Array.from({ length: atual.series }, (_, i) => i + 1)
    .find((n) => !atual.feitas.some((f) => f.numero === n));
  const anterior = atual.anteriores.find((a) => a.numero === numero) ?? atual.anteriores.at(-1);
  const cargaKg = ajuste.cargaKg ?? atual.feitas.at(-1)?.cargaKg ?? anterior?.cargaKg ?? 0;
  const repeticoes = ajuste.repeticoes ?? atual.repeticoes;

  // Última série salva: a desta sessão ou, ao reabrir o app, a do exercício atual.
  const paraDesfazer = itens.flatMap((i) => i.feitas.map((f) => ({ ...f, item: i })))
    .findLast((f) => (ultima ? f.qual === ultima : f.item === atual));

  function irPara(exercicioId) {
    setEscolhido(exercicioId);
    setAjuste({});
  }

  function feito() {
    series.salvar(atual.exercicioId, numero, { cargaKg, repeticoes });
    setUltima(`${atual.exercicioId}/${numero}`);

    const acabou = atual.feitas.length + 1 >= atual.series;
    const proximo = acabou && (faltando.find((i) => itens.indexOf(i) > itens.indexOf(atual))
      ?? faltando.find((i) => i !== atual));
    if (proximo) irPara(proximo.exercicioId);
    else setAjuste({});
  }

  function desfazer() {
    series.desfazer(paraDesfazer.qual);
    setUltima(null);
    setEscolhido(paraDesfazer.item.exercicioId);
    // Volta com os mesmos números, para a pessoa só corrigir.
    setAjuste({ cargaKg: paraDesfazer.cargaKg, repeticoes: paraDesfazer.repeticoes });
  }

  function terminar() {
    executar(async () => {
      if (!(await series.enviar())) throw new Error(SEM_ENVIO);
      const { guardado } = await finalizarTreino(treino.id);
      if (!guardado) return navegar('/', { replace: true });
      navegar(endereco, { replace: true });
      await aoTerminar();
    });
  }

  function voltarParaTreino() {
    // "default" é quando a pessoa abriu este endereço direto, sem tela anterior.
    if (chaveDaTela === 'default') navegar(endereco, { replace: true });
    else navegar(-1);
  }

  if (perguntando) {
    const nadaFeito = itens.every((i) => i.feitas.length === 0);
    return (
      <Confirmar
        pergunta="Terminar agora?"
        explicacao={nadaFeito
          ? 'Você ainda não fez nenhuma série, então este treino não vai ser guardado.'
          : `Ainda ${faltando.length === 1 ? 'falta' : 'faltam'} ${plural(faltando.length, 'exercício', 'exercícios')}. O que você já fez fica salvo.`}
        nao="Continuar treinando"
        sim={ocupado ? 'Terminando...' : 'Terminar treino'}
        aoCancelar={() => setPerguntando(false)}
        aoConfirmar={terminar}
        erro={erro}
        ocupado={ocupado}
      />
    );
  }

  if (parte === 'como-fazer') return <ComoFazer item={atual} aoVoltar={voltarParaTreino} />;
  if (parte === 'exercicios') {
    return (
      <ExerciciosDoTreino
        itens={itens}
        atual={atual}
        aoVoltar={voltarParaTreino}
        aoEscolher={(id) => { irPara(id); voltarParaTreino(); }}
        aoTerminar={() => setPerguntando(true)}
      />
    );
  }

  const linhaDesfazer = paraDesfazer && (
    <div className="linha">
      <p className="apoio">
        {paraDesfazer.item === atual ? 'Série' : `${paraDesfazer.item.nome}, série`} {paraDesfazer.numero} salva:{' '}
        {escreverCarga(paraDesfazer.cargaKg)} × {paraDesfazer.repeticoes}
      </p>
      <button type="button" className="botao-texto" onClick={desfazer}>Desfazer</button>
    </div>
  );

  return (
    <div className="tela">
      <header className="topo">
        <Voltar para="/" texto="Sair do treino" />
        <h1>{completo ? 'Tudo feito!' : atual.nome}</h1>
        <p>{completo ? treino.nome : `Exercício ${itens.indexOf(atual) + 1} de ${itens.length}`}</p>
      </header>
      <main className="treinando">
        <div>
          <BarraAnilhas feitas={atual.feitas.length} total={atual.series} />
          <p className="serie" role="status">
            {completo && 'Você fez todas as séries.'}
            {!completo && exercicioPronto && 'Este exercício já está pronto.'}
            {!exercicioPronto && `Série ${numero} de ${atual.series}`}
          </p>
        </div>

        {!exercicioPronto && (
          <>
            <NumeroGrande rotulo="Carga (kg)" valor={cargaKg} minimo={0} maximo={999} decimal aoMudar={(valor) => setAjuste({ ...ajuste, cargaKg: valor })} />
            <NumeroGrande rotulo="Repetições" valor={repeticoes} minimo={1} maximo={100} aoMudar={(valor) => setAjuste({ ...ajuste, repeticoes: valor })} />
            <p className="apoio centro">
              {anterior
                ? `Último treino: ${escreverCarga(anterior.cargaKg)} × ${anterior.repeticoes}`
                : 'Deixe 0 kg se for só o peso do corpo.'}
            </p>
          </>
        )}

        {series.semInternet && (
          <p className="aviso-guardado" role="status">
            Sem internet. Suas séries estão guardadas no celular e serão enviadas quando ela voltar.
          </p>
        )}
        <AvisoErro>{series.recusada || erro}</AvisoErro>

        <div className="acoes">
          {completo && (
            <button type="button" className="botao botao-feito" disabled={ocupado} onClick={terminar}>
              {ocupado ? 'Terminando...' : 'Terminar treino'}
            </button>
          )}
          {!completo && !exercicioPronto && (
            <button type="button" className="botao botao-feito" onClick={feito}>Feito</button>
          )}
          {!completo && exercicioPronto && (
            <button type="button" className="botao botao-feito" onClick={() => irPara(faltando[0].exercicioId)}>
              Ir para o próximo
            </button>
          )}
          {linhaDesfazer}
          {!completo && (
            <div className="dois-botoes">
              <button type="button" className="botao-secundario" onClick={() => navegar(`${endereco}/como-fazer`)}>Como fazer</button>
              <button type="button" className="botao-secundario" onClick={() => navegar(`${endereco}/exercicios`)}>Exercícios</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
