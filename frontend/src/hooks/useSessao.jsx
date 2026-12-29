import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react';
import * as api from '../servicos/api.js';

const SessaoContext = createContext(null);

export function SessaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [situacao, setSituacao] = useState('carregando');

  const carregar = useCallback(async () => {
    setSituacao('carregando');
    try {
      const dados = await api.buscarUsuario();
      setUsuario(dados.usuario);
      setSituacao('pronto');
    } catch (erro) {
      // 401 quer dizer apenas que ninguém entrou ainda.
      setUsuario(null);
      setSituacao(erro.status === 401 ? 'pronto' : 'sem-conexao');
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const letraMaior = Boolean(usuario?.letraMaior);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('letra-maior', letraMaior);
  }, [letraMaior]);

  // Sem ninguém logado, vale a cor padrão.
  const cor = usuario?.cor ?? 'amarelo';
  useLayoutEffect(() => {
    document.documentElement.dataset.cor = cor;
  }, [cor]);

  // Usado quando a API avisa que o login venceu: volta para a tela Entrar.
  const expirar = useCallback(() => setUsuario(null), []);

  const valor = {
    usuario,
    situacao,
    carregar,
    expirar,
    entrar: async (dados) => setUsuario((await api.entrar(dados)).usuario),
    cadastrar: async (dados) => setUsuario((await api.cadastrar(dados)).usuario),
    // Muda na hora; se não der para salvar, volta como estava.
    mudarPreferencias: async (novas) => {
      setUsuario({ ...usuario, ...novas });
      try {
        await api.mudarPreferencias(novas);
      } catch (erro) {
        setUsuario(usuario);
        throw erro;
      }
    },
    sair: async () => {
      await api.sair();
      setUsuario(null);
    },
  };

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export const useSessao = () => useContext(SessaoContext);
