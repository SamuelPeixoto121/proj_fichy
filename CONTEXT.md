# Contexto do Fichy

Resumo para retomar o desenvolvimento em uma conversa nova.

## O que é
App de treino de academia, simples o bastante para pessoas mais velhas. Projeto de portfólio.
Planejamento e telas: ver `docs/planejamento.md`.

## Tecnologias
Node.js, Express 5 (MVC), MySQL 8 com Sequelize, React com Vite. Tudo em JavaScript. Testes com Vitest e Supertest.

## Como trabalhamos
- Windows, PowerShell e VS Code; explicar para iniciante, com comandos exatos.
- Uma etapa por vez. Antes de cada commit: `npm test`, `git status`, `git diff --check`.
- Depois: commit em português (`feat:`, `fix:`, `docs:`, `chore:`), `git push` e árvore limpa.
- Mudanças visuais: mostrar prévia e esperar aprovação.
- Mesma organização dos outros projetos: pastas `backend` e `frontend`, npm workspaces, comandos na raiz com `npm`.
- Sem serviços pagos. Segredos só no `backend/.env`, nunca no Git.

## Estado atual
- [x] Etapa 0: desenho das telas
- [x] Etapa 1: estrutura do projeto
- [x] Etapa 2: banco, models e exercícios iniciais
- [ ] Etapa 3: cadastro e login (API pronta; faltam as telas)
