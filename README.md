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
npm run build      # build de produção
```

Para regenerar o HTML único:

```bash
cd csmanager
npx vite build --base ./
node_modules/.bin/html-inline -i dist/index.html -o ../cs-manager-redesign.html
```
