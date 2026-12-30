# Contexto do Fichy

Resumo para retomar o desenvolvimento em uma conversa nova.

## O que é
App de treino de academia, simples o bastante para pessoas mais velhas. Projeto de portfólio.
Planejamento e telas: ver `docs/planejamento.md`.

## Tecnologias
Node.js, Express 5 (MVC), MySQL 8 com Sequelize, React com Vite. Tudo em JavaScript. Testes com Vitest, Supertest e Testing Library.

## Como trabalhamos
- Windows, PowerShell e VS Code; explicar para iniciante, com comandos exatos.
- Uma etapa por vez. Antes de cada commit: `npm test`, `git status`, `git diff --check`.
- Depois: commit em português (`feat:`, `fix:`, `docs:`, `chore:`), `git push` e árvore limpa.
- Mudanças visuais: mostrar prévia e esperar aprovação.
- Mesma organização dos outros projetos: pastas `backend` e `frontend`, npm workspaces, comandos na raiz com `npm`.
- Sem serviços pagos. Segredos só no `backend/.env`, nunca no Git.

## Visual
- Preto (`#141414`) e branco fixos, mais uma cor de destaque. O padrão é amarelo (`#F5C400`), na variável `--cor` de `frontend/src/styles.css`.
- A pessoa escolhe a cor no Perfil: amarelo `#F5C400`, laranja `#FF8A1F`, vermelho `#FF5A4F`, rosa `#FF7DB0`, azul `#4DBDFF` ou verde `#A8D91A`. A escolha fica salva na conta, pelo nome; os tons ficam no `styles.css`, em `[data-cor]`. Cor nova: mudar também o model, uma migration e `CorDoApp.jsx`.
- Perfil: lista de configurações, uma tela para cada. Configuração nova: mais um item em `CONFIGURACOES`, no `Perfil.jsx`.
- Texto em cima da cor é sempre preto; a cor nunca é usada em letras. Avisos de erro têm ícone e texto, sem depender de cor.
- Todo botão afunda ao toque e volta com mola: `frontend/src/utils/movimento.js` marca o botão e a animação fica no fim do `styles.css`. Quem pede menos movimento no celular não vê.
- Barra com anilhas: cada par pintado é uma etapa feita.
- Exercício novo: escrever o guia em `frontend/src/dados/guias.js`, com o mesmo nome do banco, e pôr as imagens `-1` e `-2` em `frontend/public/exercicios`. Sem guia, o cartão mostra só a instrução curta.
- Ilustrações são CC BY-SA 4.0: manter os créditos no `README.md` e em `LICENCA.md`.
- Tamanhos de letra em `rem`: a letra maior só troca o tamanho base (18px para 22px), com a classe `letra-maior` no `<html>`.

## Estado atual
- [x] Etapa 0: desenho das telas
- [x] Etapa 1: estrutura do projeto
- [x] Etapa 2: banco, models e exercícios iniciais
- [x] Etapa 3: cadastro e login (API e telas)
- [x] Etapa 4: lista de exercícios
- [x] Etapa 5: fichas de treino (apagar só desativa a ficha, para o histórico guardar o nome)
- [x] Etapa 6: registro do treino (um em andamento por vez; a fila de séries fica em `frontend/src/hooks/useSeries.js`)
- [x] Etapa 7: histórico, letra maior e cor do app
