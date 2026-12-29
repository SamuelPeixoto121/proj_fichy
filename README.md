# Fichy

App de **treino de academia**, simples o bastante para qualquer idade, desenvolvido como projeto de portfólio de Ciência da Computação. A ideia é o aluno ter a ficha no celular, registrar os treinos e acompanhar a evolução.

> **Em desenvolvimento.** O que já funciona e o que falta está em [Funcionalidades](#funcionalidades).

Para retomar o desenvolvimento, veja o resumo técnico em [CONTEXT.md](CONTEXT.md).

## Funcionalidades

**Já implementado**

- Banco de dados com 23 exercícios iniciais, separados por grupo muscular.
- Cadastro e login, com a conta aberta por 7 dias no mesmo navegador.
- Telas com letras e botões grandes, "Mostrar senha" e avisos de erro com ícone e texto.
- Lista de exercícios com explicação simples e filtro por parte do corpo.
- Fichas de treino: criar, editar e apagar. Segurar e arrastar muda a ordem dos exercícios.
- Guia dos 23 exercícios: ilustração do começo e do fim do movimento, o que usar, como segurar, passo a passo, respiração e cuidados.
- Registro do treino: um exercício por vez, carga e repetições com botões − e +, desfazer e continuar de onde parou. Sem internet, as séries ficam guardadas no celular e são enviadas depois.
- Resumo ao terminar e treinos da semana na tela inicial.
- Histórico de treinos por mês, com as cargas e repetições de cada exercício.
- Letra maior no app inteiro, escolhida no Perfil e salva na conta.
- Seis opções de cor para o app, também no Perfil e salvas na conta.
- Testes automatizados da API e das telas.

**Planejado**

- Depois da primeira versão: acompanhamento por personal trainer.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, React Router, dnd-kit, Vite, CSS |
| Backend | Node.js, Express 5 (MVC) |
| Banco de dados | MySQL 8 com Sequelize |
| Autenticação | JWT em cookie `httpOnly` e `bcryptjs` |
| Testes | Vitest, Supertest e Testing Library |
| Organização | Monorepo com npm workspaces |

## Arquitetura

```text
Frontend React  ──►  API REST (Express)  ──►  MySQL
      telas            validação e regras      usuários, exercícios,
                                               fichas e treinos
```

Em desenvolvimento, o Vite encaminha as chamadas `/api` para o backend, na porta 3000.

## Estrutura de pastas

```text
proj_fichy/
├── package.json         scripts da raiz (workspaces)
├── LICENSE              licença MIT
├── backend/
│   ├── .env.example     modelo das variáveis de ambiente
│   ├── src/
│   │   ├── app.js       montagem do Express e das rotas
│   │   ├── server.js    inicialização do servidor
│   │   ├── config/      conexão com o banco
│   │   ├── controllers/ regras de cada rota
│   │   ├── database/    migrations e dados iniciais
│   │   ├── middlewares/ login, limite de tentativas, segurança e erros
│   │   ├── models/      models do Sequelize
│   │   ├── routes/      rotas da API
│   │   ├── services/    regras: conferência dos dados e cargas anteriores
│   │   └── scripts/     utilitários
│   └── tests/           testes automatizados
├── frontend/
│   ├── index.html
│   ├── public/          ilustrações dos exercícios
│   ├── src/
│   │   ├── App.jsx      rotas das telas
│   │   ├── styles.css   cores, letras e botões
│   │   ├── componentes/ campos, avisos, menu e barra com anilhas
│   │   ├── dados/       guia completo de cada exercício
│   │   ├── hooks/       sessão, busca de dados, envio e fila de séries
│   │   ├── paginas/     uma por tela
│   │   ├── servicos/    api.js, com todas as chamadas à API
│   │   └── utils/       conferência dos campos e textos
│   └── tests/           testes das telas
└── docs/                planejamento e desenho das telas
```

## Como rodar localmente

**Pré-requisitos:** Node.js 22 ou mais novo, npm e MySQL 8. Os comandos são para o PowerShell, na raiz do projeto.

**1. Instalar as dependências:**

```powershell
npm install
```

**2. Configurar as variáveis de ambiente.** Copie o exemplo e preencha a senha do MySQL (`DB_SENHA`):

```powershell
Copy-Item backend\.env.example backend\.env
notepad backend\.env
```

Preencha também o `JWT_SECRET`, com pelo menos 32 caracteres. Para gerar um:

```powershell
node -p "require('crypto').randomBytes(32).toString('hex')"
```

O arquivo `.env` fica fora do Git e nunca deve ser publicado.

**3. Criar o banco, as tabelas e os exercícios:**

```powershell
npm run db:criar
npm run db:migrar
npm run db:popular
```

**4. Iniciar o sistema:**

```powershell
npm run dev
```

Abra `http://localhost:5173`.

## Scripts

Todos rodam na raiz do projeto.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia a API e o frontend juntos |
| `npm run dev:backend` | Inicia só a API |
| `npm run dev:frontend` | Inicia só o frontend |
| `npm run build` | Compila o frontend |
| `npm start` | Inicia a API sem recarregar sozinha |
| `npm test` | Executa todos os testes |
| `npm run test:backend` | Executa só os testes da API |
| `npm run test:frontend` | Executa só os testes das telas |
| `npm run db:criar` | Cria o banco |
| `npm run db:migrar` | Cria e atualiza as tabelas |
| `npm run db:popular` | Insere os exercícios iniciais |
| `npm run db:listar` | Mostra os exercícios cadastrados |

## API

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/saude` | Público | Verifica se a API está no ar |
| POST | `/api/auth/cadastro` | Público | Cria uma conta |
| POST | `/api/auth/login` | Público | Entra na conta |
| POST | `/api/auth/logout` | Público | Sai da conta |
| GET | `/api/auth/eu` | Logado | Dados do usuário logado |
| PATCH | `/api/auth/eu` | Logado | Salva a cor do app e o tamanho da letra |
| GET | `/api/exercicios` | Logado | Lista de exercícios |
| GET, POST | `/api/fichas` | Logado | Lista e cria fichas |
| GET, PUT, DELETE | `/api/fichas/:id` | Logado, só o dono | Abre, edita e apaga uma ficha |
| GET | `/api/treinos` | Logado | Histórico, 20 por vez (`?antesDe=id` traz os mais antigos) |
| GET | `/api/treinos/resumo` | Logado | Treino em andamento e últimos treinos |
| POST | `/api/treinos` | Logado | Começa um treino a partir de uma ficha |
| GET | `/api/treinos/:id` | Logado, só o dono | Abre um treino |
| PUT, DELETE | `/api/treinos/:id/series/:exercicioId/:numero` | Logado, só o dono | Salva ou desfaz uma série |
| PATCH | `/api/treinos/:id/finalizar` | Logado, só o dono | Termina o treino |

## Segurança

- Senhas guardadas apenas como hash bcrypt (custo 12), com mínimo de 8 caracteres.
- Token JWT em cookie `httpOnly` e `SameSite=Lax`, válido por 7 dias.
- Cada pessoa só acessa as próprias fichas e treinos; os dos outros respondem como inexistentes.
- Limite de tentativas no login e no cadastro.
- O login leva o mesmo tempo quando o e-mail não existe.
- Erros em JSON, sem detalhes internos do servidor, e cabeçalhos de segurança na API.

## Testes

```powershell
npm test
```

## Créditos

- Fonte [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/), do Braille Institute, feita para facilitar a leitura (licença OFL).
- Ilustrações dos exercícios: [Everkinetic](https://github.com/everkinetic/data) e [Bryl Lim, Workout Guide](https://github.com/bryllim/workout-guide), sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br). Detalhes em [LICENCA.md](frontend/public/exercicios/LICENCA.md).
- O visual seguiu orientações do [unslop](https://github.com/heydamir/unslop), de Damir Sokolovsky (CC BY 4.0), e do [Hallmark](https://github.com/nutlope/hallmark) (MIT).

## Licença

Código distribuído sob a licença MIT. Veja [LICENSE](LICENSE). As ilustrações dos exercícios têm licença própria, a CC BY-SA 4.0.

---

Feito por **Samuel Peixoto** · [LinkedIn](https://www.linkedin.com/in/samuelpeixotomiranda/) · [GitHub](https://github.com/SamuelPeixoto121)
