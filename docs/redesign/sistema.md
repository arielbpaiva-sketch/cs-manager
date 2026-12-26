# Sistema visual do CS Manager: Sinal ao vivo

A ideia em uma linha: **a cor do time é o chão da tela**. Placar, capa e cabeçalho são áreas cheias nas cores dos times, com tinta escura por cima. Todo o resto é grafite neutro (ou cinza claro), para a cor mandar.

## Tokens (`src/index.css`, expostos em `tailwind.config.js`)

| Grupo | Classes | Uso |
|---|---|---|
| Superfície | `bg-background`, `bg-card`, `bg-raised`, `border` | fundo, painel, item dentro do painel. Painel nunca vai dentro de painel |
| Texto | `text-foreground`, `text-muted-foreground`, `text-primary` | `primary` é a cor do time já ajustada para leitura no tema |
| Time | `on-team`, `on-rival`, `bg-team`, `bg-rival`, `text-ink` | área cheia. Sobre ela o texto é sempre `ink` |
| Estado | `text-grn`, `text-red2`, `text-gold`, `text-blu`, `text-pur` | bom, ruim, título ou atenção, informação, AWP. Fundo cheio pede `text-status-ink` |
| Jogo | `text-ct`, `text-tr`, `rateText(v)`, `rateBg(v)` | lado da partida e nota de 0 a 100 (cortes 50, 75 e 90, os do engine) |
| Logo | `bg-plate`, `bg-plate-dark` | placa atrás do logo, escolhida pelo `TeamPlate` |

`theme.ts` recebe a cor da organização e calcula `--team` (tinta escura com 6:1 ou mais) e `--primary` (texto). Em confronto, ponha `style={rivalVars(nosso, deles)}` no elemento de fora: se as duas cores forem parecidas, o rival vira cinza.

## Tipografia: Archivo variável, embutida (`src/assets/fonts`)

- Escala em px: `xs` 12, `sm` 14, `base` 16, `lg` 18, `xl` 22, `2xl` 28, `3xl` 36, `4xl` 48, `5xl` 64, `6xl` 88, `7xl` 120. Nada abaixo de 12.
- `wide`: placar, nome próprio e número principal. `narrow`: manchete. Sem classe: todo o resto.
- `num`: algarismos de mesma largura, para coluna de tabela e valor que muda.

## Medidas e movimento

- Espaço: escala do Tailwind, com 4, 8, 12, 16, 24 e 40 px como passos usuais. Tela com `p-4 lg:p-6`, vão entre painéis de 16.
- Raio: `sm` 3 (célula), `md` 4 (etiqueta), `lg` 6 (painel e botão), `xl` 10 (janela). Sombra só `shadow-lift`, só em janela e item flutuante.
- Tempo: `--t-fast` 120 ms (hover), `--t-base` 220 ms (entrada), `--t-slow` 600 ms (divisa do placar). Curva única: `--ease`.
- Animações pelo motivo: `enter` chegou, `tick` número mudou, `stamp` round fechou, `wipe` vitória tomou a tela, `grow-x` barra encheu, `now` está acontecendo, `Confetti` título. Com `prefers-reduced-motion` todas viram corte seco.

## Componentes (`src/components/game`)

- `Panel` e `Notice`: bloco com título e aviso. `PageHeader`: título da tela, ajuda e um número à direita.
- `Modal`, `ModalBody`, `ModalFoot`, `CloseButton`: única janela do jogo. Prende o foco, fecha com Esc e devolve o foco. Sem `onClose`, a decisão é obrigatória.
- `MatchField`: o campo dividido. `split` de 0 a 100 move a divisa.
- `PlayerPhoto` recorta no rosto (posições em `photo-focus.ts`), `PlayerAvatar` é a miniatura, `TeamPlate` é o logo.
- `Figure` número com rótulo, `Tick` número que anima ao mudar, `OvBadge`, `StatBar`, `Delta`, `Trend`, `Seg`, `SortHead`, `Tag`, `Empty`.
- `Decision` e `NegotiationRow`: linha que pede resposta do jogador, igual no Início e no Mercado.

## Receita de tela nova

1. `PageHeader` com o título e uma frase.
2. Um bloco dominante: área `on-team`, fotos ou um número em `wide text-4xl` ou maior.
3. O detalhe em `Panel`, com tabela e `num` nas colunas.
4. Lista vazia com `Empty`, dizendo o que falta.
5. Texto do engine passa por `plain()` ou `roundNote()` (`src/lib/text.ts`), que tiram os emojis.
6. Conferir nos dois temas, em 1366x768, e com dois times de cor clara (Vitality) e escura (G2).
