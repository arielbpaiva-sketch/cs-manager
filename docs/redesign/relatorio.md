# Relatório do redesign visual

Branch `redesign-visual`, 26 de dezembro de 2026. `csmanager/src/engine.ts` está idêntico ao da main.

## 1. Por que o jogo parecia feio

1. **Uma receita só pra tudo.** O mesmo card de borda fina servia pro balanço do mês e pra final do Major.
2. **Letra miúda.** 161 das 278 classes de tamanho escritas à mão tinham 11px ou menos, e o placar ao vivo era do tamanho de um título de seção.
3. **Imagem escondida.** 77 fotos e 38 logos, exibidos entre 18 e 26px.
4. **Cor sem regra.** Atributo 90 saía em vermelho, a cor da derrota, e FURIA e Falcons dividiam o mesmo verde-água.
5. **Pico sem festa.** Título, eliminação e vitória de mapa cabiam num card de 100px.

Tela por tela em [diagnostico.md](diagnostico.md).

## 2. As três direções

| A. Sinal ao vivo (escolhida) | B. Súmula | C. Telão |
|---|---|---|
| ![](direcoes/a-sinal-ao-vivo.webp) | ![](direcoes/b-sumula.webp) | ![](direcoes/c-telao.webp) |

A venceu por mostrar os dez jogadores, o placar, os rounds e os controles juntos em 1366x768. Nela o momentum virou a divisa do placar, que era uma pílula de 8px, e a cor do time muda a cara de cada carreira. B lê bem e emociona pouco. C emociona e esconde os dados. Os protótipos de B e C continuam em `direcoes/`, com paleta e fontes no `:root` de cada HTML.

## 3. Antes e depois

São 152 pares em [antes-e-depois/](antes-e-depois/README.md): 38 telas, dois temas, 1366x768 e 1920x1080. Cinco momentos novos (contratação fechada, série perdida, match point, evento e primeiro acesso) estão só em `depois/`, porque o jogo antigo não foi fotografado neles. Nos prints de série perdida, série vencida e match point o placar foi forçado para a foto.

## 4. O que mudou no sistema

- **Cor:** tokens refeitos nos dois temas. Os 43 hex soltos viraram zero. A cor do time tem duas formas calculadas: área cheia e texto legível.
- **Fonte:** Archivo variável embutida substitui as três do Google Fonts. Nada carrega da rede.
- **Componentes:** `src/components/game/` foi refeito. Nasceram `MatchField` (placar dividido), `Modal` (única janela do jogo), `Negotiation` e `Confetti`.
- **Movimento:** cada animação tem um motivo e todas viram corte seco com `prefers-reduced-motion`.
- **Biblioteca nova:** nenhuma.

Pra criar tela no mesmo padrão, siga a receita no fim de [sistema.md](sistema.md).

## 5. O que saber antes de juntar na main

### Mudou de lugar ou de forma

- As setas "Seção anterior" e "Próxima seção" do cabeçalho saíram: o menu lateral mostra as dez seções o tempo todo.
- O rodapé com caixa, próximo evento e alertas foi para o cabeçalho e para o selo do menu Início.
- As três confirmações do navegador (simular o campeonato, novo jogo e excluir save) viraram janelas do jogo.
- Os emojis dos textos do engine são retirados só na exibição. As bandeiras ficam.
- `scripts/build-single.mjs` chamava o `html-inline` de um jeito que falha no Windows. Agora usa `npx`.

### Depende do engine

- **Bug antigo, vale corrigir:** pausar e retomar antes do round seguinte liga um segundo relógio, e a partida corre em dobro. Medido: 12 rounds no tempo de 5. O relógio que sobra também pode disparar na partida seguinte e gerar o erro `forEach` em `driftPerf`. A correção é um `clearTimeout(M.timer)` em `togglePause`.
- Com menos de 5 titulares de um lado, `matchupDetail` devolve NaN. A tela agora escreve "sem dado".
- A contratação fechada não tem evento próprio. A tela percebe quando a negociação muda para `done`.
- O traço `cons` aparece como "cons" no Elenco porque não tem nome cadastrado em `TRAITS`.
- O OV do Elenco inclui forma, moral e lesão, e o da ficha é o base: KSCERATO sai com 90 em uma e 80 na outra. Já era assim, e a coluna ganhou uma explicação ao passar o mouse.
- Alguns textos do engine ainda usam travessão.

### Ficou de fora

- Imagem dos mapas (Mirage, Nuke e os outros): o projeto não tem nenhuma, e o veto ficou tipográfico.
- Som, celular e tablet.
- Fotos maiores: as originais têm 256x171, então os retratos grandes ficam um pouco suaves em 1920.
- A linha "O que mais me incomoda" veio sem preencher. Assumi partida e campeonato com cara de finanças.
- O pedido fala em React 18. O projeto está em React 19.

### Como foi conferido

- **Temporada:** carreiras jogadas por robô clicando na interface, em rodadas de cerca de 70 segundos. FURIA, Vitality, G2 e um time criado do zero viraram o ano de 2025. Na era de 2019, a Astralis foi de janeiro a maio. Nenhum beco sem saída e nenhum botão coberto. O único erro foi o do relógio, descrito acima. Dispensar, baixar e carregar save, baixar o cartão, excluir save e novo jogo foram testados um a um. Só o "Copiar" do cartão ficou sem teste.
- **Contraste:** medido nas 38 telas, nos dois temas, com a FURIA. Nenhum texto abaixo de 4,5:1 (3:1 em texto grande). A cor calculada para 43 times também foi medida contra cada fundo, e o pior caso dá 4,61:1 (TYLOO).
- **Teclado:** 32 paradas de Tab no Início com foco visível nos dois temas. A janela prende o foco, fecha com Esc e devolve.
- **Tamanho:** nenhuma tela estoura na horizontal em 1366x768 ou 1920x1080.
- **Offline:** HTML único aberto sem rede até uma partida ao vivo. Zero pedidos externos, zero imagem quebrada, fontes e bandeiras carregadas.

### Não conferido

- Firefox, Safari e leitor de tela. Tudo rodou no Chrome.
- Save feito na versão 2.0.0 e ano completo na era de 2019.
- Uma pessoa jogando de verdade.
