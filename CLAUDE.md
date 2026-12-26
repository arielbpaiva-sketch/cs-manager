# cs-manager

Jogo de gestão de elenco de Counter-Strike, estilo Football Manager. O código fica em `csmanager/` (React, TypeScript, Vite) e a regra do jogo inteira em `csmanager/src/engine.ts`.

## Onde o jogo abre

- Versão divulgada, a que os amigos jogam: https://arielbpaiva-sketch.github.io/cs-manager/
- Versão de teste, pra revisão do Ariel: https://arielbpaiva-sketch.github.io/cs-manager/staging/

A automação **Publicar no site** (`.github/workflows/publicar-site.yml`) monta as duas a cada envio que muda `csmanager/` na `main` ou na `staging`. Ninguém copia nada à mão. Pra publicar de novo sem mudar nada, rode a automação na aba Actions (Run workflow).

O repositório é público desde 26/12/2026. Nada de chave, senha ou dado pessoal em commit.

## Branches, PR e publicação

- **`main`** é a versão divulgada.
- **`staging`** é a versão de teste. Tudo entra nela antes de ir pra `main`.
- Toda mudança sai de uma branch nova a partir da `staging` atualizada, com nome curto em kebab-case dizendo o que muda:

  ```bash
  git fetch origin && git checkout -b nome-da-mudanca origin/staging
  ```

- O PR tem base na `staging`. Mudança que não tem a ver com a branch vai em outro PR.
- O Ariel revisa em `/staging/` depois do merge e decide quando abrir o PR da `staging` pra `main`.
- Merge só com a aprovação do Ariel no chat, mesmo com a checagem verde.
- Nunca: push direto na `main` ou na `staging`, `git push --force`, apagar branch remota.

## Cuidados

- Os saves ficam no navegador (IndexedDB, banco `csmanager`). A raiz e a pasta `staging/` estão no mesmo endereço, então dividem os mesmos saves: um save aberto na versão de teste pode voltar diferente pra versão divulgada. Exporte o save em `.json` antes de testar algo que mexe no formato dele.
- O build do site roda `vite build --base ./`, sem `tsc`. Caminho de imagem, fonte ou arquivo precisa ser relativo: caminho começando com `/` quebra dentro de `staging/`.
- Os arquivos `cs-manager-v*.html` da raiz são o jogo em arquivo único, pra mandar por anexo (`npm run build:single` dentro de `csmanager/`). O site não usa esses arquivos.
