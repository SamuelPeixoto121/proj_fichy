# Fichy

App de treino de academia, simples o bastante para qualquer idade.

## Como rodar (PowerShell, duas janelas)

Janela 1 (servidor):

    cd "$HOME\projetos_pessoais\proj_fichy\server"
    npm.cmd install
    npm.cmd run dev

Janela 2 (tela):

    cd "$HOME\projetos_pessoais\proj_fichy\client"
    npm.cmd install
    npm.cmd run dev

Depois abra http://localhost:5173

## Testes

    cd "$HOME\projetos_pessoais\proj_fichy\server"
    npm.cmd test

## Banco de dados (MySQL)

Na primeira vez:

    cd "$HOME\projetos_pessoais\proj_fichy\server"
    Copy-Item .env.example .env
    notepad .env          # coloque a senha do MySQL e salve
    npm.cmd run db:criar
    npm.cmd run db:migrar
    npm.cmd run db:popular
    npm.cmd run db:listar
