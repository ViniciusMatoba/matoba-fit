# CLAUDE.md — Matoba Fit

App de treinos (React + Vite + Firebase, PWA). Comunicação sempre em pt-BR.
Publicado em https://viniciusmatoba.github.io/matoba-fit/

## Versão: obrigatório a cada mudança

1. Novo bloco no topo de `CHANGELOG` em `src/version.js` (única fonte do histórico).
2. Mesma versão no `package.json`.

Regra: patch = correção; minor = função nova; major = mudança grande ou incompatível.

## Lançar (só com o OK do usuário)

    npm run release -- "Título"
    npm run release -- "Título" --dry-run   # só verifica

## Outros comandos

    npm run dev:demo   # porta 5180, sem login, dados de exemplo
    npm run dev        # porta 5181, com login
    npm test

## Cuidados

- Mesmo projeto Firebase do Matoba Finanças. As regras do banco ficam SÓ em
  `../matobafinancias-main/firestore.rules` (ver `regras-firestore.txt`). Não criar `firebase.json` aqui.
- Atualização automática, como no Finanças (`src/atualizacao.js`): o service worker novo assume na hora
  (`skipWaiting`) e a página recarrega sozinha, esperando janela aberta, digitação ou edição de treino
  terminar. Não voltar a deixar o service worker em espera: na v1.2.0 isso prendeu o celular na versão antiga.
  Dado digitado que não esteja no rascunho precisa entrar em `ocupado()`.
