# Diagnóstico: por que o cs-manager parecia feio

Base: 38 telas fotografadas em `antes/` (2 temas, 1366x768 e 1920x1080), carreira da FURIA em junho de 2025. A linha "O que mais me incomoda" do pedido veio sem preencher, então assumi o que está no contexto: partida e campeonato com cara de tela de finanças.

## Os 5 motivos

1. **Uma receita só pra tudo.** Card com borda de 1px e rótulo cinza de 11px em caixa-alta aparece no balanço do mês e na final do Major. O olho não descobre o que importa.
2. **Tipografia miúda.** Das 278 classes de tamanho escritas à mão, 161 têm 11px ou menos. O placar da partida ao vivo tem o tamanho de um título de seção.
3. **Imagem escondida.** Há 77 fotos e 38 logos, exibidos entre 18 e 26px. A foto do jogador some na negociação, onde entram as iniciais. Logos pretos (Spirit, MIBR, B8, EG) desaparecem no tema escuro.
4. **Cor sem regra.** O melhor atributo (90 ou mais) sai em vermelho, a mesma cor de derrota. CT e TR ficam sem cor porque `bg-blu` nunca existiu no Tailwind. FURIA e Falcons aparecem no mesmo verde-água. São 43 hex soltos.
5. **Pico sem festa.** Título, eliminação e vitória de mapa cabem num card de 100px, menor que o bloco "Velocidade". Fora um fade de 0,25s, nada se mexe.

## Tela por tela

| Tela | Print | O que está errado |
|---|---|---|
| Partida ao vivo | `18`, `18b`, `18c` | Placar 7 a 3 jogado nas pontas. Momentum numa pílula cinza de 8px e num gráfico reto, porque a escala vai a ±100 e o valor real fica em ±20. Tabela do rival abaixo da dobra. |
| Fim de mapa e de série | `18d`, `18e` | "Série vencida!" em 15px na coluna lateral. Mapa e série recebem o mesmo tratamento. |
| Preparação e veto | `17`, `17b`, `17c` | Cinco cards numa coluna de 760px, com "Iniciar mapa" no fim da rolagem. O veto é uma fila de pílulas riscadas. |
| Hub, fase suíça | `16` | O confronto do dia é uma linha de texto sem logo. A suíça são três listas cinza. |
| Hub, playoffs | `16b` | Chave sem linhas de ligação e com colunas desalinhadas: não dá pra seguir o próprio time. |
| Campeão e eliminado | `16c`, `16d` | Um card de 100px pros dois casos, com o botão maior que a palavra "campeão". |
| Início | `02`, `02b` | "FURIA é campeã do Major" tem o mesmo peso de "chorando aqui, que time". Barras cheias em vermelho. |
| Ficha do jogador | `04` a `04d` | Cabeçalho verde-oliva fixo, igual pra qualquer time. No tema claro a ficha segue escura com texto escuro, e metade some. |
| Elenco | `03` | Foto de 26px e metade da tela vazia em 1920. |
| Química | `05` | Matriz em que vermelho quer dizer entrosamento alto. |
| Táticas e mapas | `06` | Quatro cards empilhados. O pool de mapas, que decide partida, fica no fim. |
| Mercado | `07`, `07b`, `07c` | Botão colorido repetido em toda linha: 20 chamadas gritando ao mesmo tempo. |
| Negociação | `08`, `08b`, `08c` | Iniciais no lugar da foto. O preço pedido e a proposta têm o mesmo tamanho do rodapé. |
| Financeiro | `09` | Oito cards iguais. O saldo de $14M disputa atenção com o rótulo dele. |
| Calendário | `10`, `10b` | Lista de linhas idênticas: Major e torneio regional se confundem. |
| Infraestrutura | `11` | Oito cards com barra e botão, sem dizer onde investir dá mais retorno visual. |
| Ranking | `12` | Logo de 20px, bandeira repetida em duas colunas e a tabela esticada em 1366px. |
| Saves | `13` | Emojis nos botões e nenhuma ideia de qual carreira está salva. |
| Matéria | `14` | Notícia de título sem foto, sem logo e sem data em destaque. |
| Setup | `01` a `01c` | Primeira tela do jogo é um formulário. O escudo dos times tem 18px. |

## Checagem mecânica

Quatro subagentes Haiku varreram 26 arquivos, um grupo de telas pra cada. Conferi 9 apontamentos por amostragem e os 9 batiam com o código.

| Checagem | Resultado |
|---|---|
| Cor fora de token | 43 hex, mais `bg-blu`, `bg-pur` e `border-l-pur`, que não geram CSS |
| Tamanho fora de escala | 278 usos de `text-[Npx]` em 12 valores, incluindo 13px, 13,5px e 14px convivendo |
| Componente duplicado | 3 cascas de modal, 5 cabeçalhos de tabela, 4 barras de progresso, 4 mensagens de lista vazia |
| Contraste em risco | 13 textos com menos de 12px e opacidade reduzida |
| Emoji como ícone | 24 pontos, entre eles tema claro/escuro, salvar, retomar e pausar |
| Estado sem tratamento | Linha de tabela que só abre no mouse, cabeçalho de ordenação sem foco, modal que ignora Esc, busca do Elenco sem mensagem de vazio |
