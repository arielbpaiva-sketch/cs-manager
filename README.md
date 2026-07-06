# cs-manager

Jogo de gestão de elenco de Counter-Strike, estilo Football Manager.

## Versões

| Arquivo | O que é |
|---|---|
| `cs-manager-v1.7.0 copy.html` | **Versão original** — jogo completo em um único HTML (vanilla JS). Referência. |
| `cs-manager-redesign.html` | **Novo redesign** — mesmo jogo, UI reconstruída (React + Tailwind + shadcn/ui), tema dark esports/FM refinado. Arquivo único, é só abrir no navegador. |
| `csmanager/` | Código-fonte do redesign (projeto Vite/React/TS). |

## O redesign (branch `redesign-ui`)

A lógica do jogo foi **portada praticamente verbatim** do HTML original para `csmanager/src/engine.ts` (mesma simulação: atributos, química, táticas, mercado, negociações, finanças, torneios com chaveamento e a partida round-a-round). Só a **camada de apresentação** foi reescrita: as funções que montavam HTML/DOM viraram *hooks* que o React controla, garantindo que nenhuma mecânica fosse alterada.

- **Stack:** React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Tema:** dark "esports/HLTV/Football Manager" refinado (IBM Plex Sans/Mono, acento laranja)
- **Telas:** Setup, Início, Elenco, ficha do jogador estilo FM (com radar), Química, Táticas & Mapas, Mercado (agentes livres / clubes / vender + negociações), Calendário, Infraestrutura, Ranking, Saves, Hub de campeonato e Partida ao vivo.

## Rodar o redesign

Pronto para usar (sem build): abra **`cs-manager-redesign.html`** direto no navegador.

Para desenvolver:

```bash
cd csmanager
npm install        # (ou pnpm install)
npm run dev        # servidor de desenvolvimento
```

Para gerar o build / o HTML único pronto pra distribuir:

```bash
cd csmanager
npm run build:single   # gera ../cs-manager-redesign.html (bundle único, offline)
```

> ⚠️ **Não use `npm run build`.** Ele roda `tsc -b` antes do Vite e o projeto tem dívida
> de tipos pré-existente (erros estritos em `ui/calendar`, `ui/resizable`, etc.), então o
> build de produção aborta no gate do TypeScript **mesmo com o app funcionando**. Para
> empacotar use `npm run build:single` (ou, só o bundler, `node_modules/.bin/vite build`),
> que não passam pelo `tsc`. O jogo empacota e roda normalmente por esse caminho.

## Distribuir para os amigos

Mande o arquivo **`cs-manager-redesign.html`** (é self-contained: fotos, logos, CSS e JS
embutidos; funciona offline, dois cliques e joga). Pontos a saber:

- **Saves:** o jogo salva sozinho no `localStorage` do navegador de cada jogador (chave
  `csm_saves`) — cada amigo tem o próprio progresso, na própria máquina. Há **exportar/importar
  save `.json`** (aba *Saves* e tela inicial) como rede de segurança e pra trocar de máquina.
- **Abrindo de `file://`:** o `localStorage` de arquivos locais pode variar entre navegadores;
  se quiser máxima confiabilidade dos saves automáticos, hospede o HTML num link estável
  (GitHub Pages, Netlify, etc.) e mande o link. De qualquer forma, o export `.json` cobre o risco.
- **Primeira vez:** um guia rápido de 6 passos aparece automaticamente na primeira partida
  (e pode ser reaberto no **?** ao lado do botão de tema) — pensado pra quem nunca jogou Football Manager.
