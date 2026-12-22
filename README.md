# Matoba Fit

Registro de treinos, com o mesmo login do Matoba Finanças (mesmo projeto Firebase).

    npm install
    npm run dev:demo    # http://localhost:5180 — sem login, dados só no navegador (com exemplos)
    npm run dev         # http://localhost:5181 — com login e banco de dados
    npm test
    npm run build

Os dados do Firebase ficam em `.env` (fora do Git), com as mesmas chaves VITE_FIREBASE_* do Finanças.

## Falta para usar no celular

1. Liberar a coleção `fit` nas regras do banco (ver `regras-firestore.txt`).
2. Criar o repositório `matoba-fit` no GitHub e publicar `dist/` no GitHub Pages.
3. Abrir o endereço no celular, entrar e usar "Adicionar à tela inicial".
