# Três direções para a partida ao vivo

Mesma tela, mesmos dados: FURIA 6 a 3 Falcons, Mirage, round 10, tirados de uma carreira real. Abra cada HTML direto no navegador, funciona sem internet.

| | A. Sinal ao vivo | B. Súmula | C. Telão |
|---|---|---|---|
| Arquivo | `a-sinal-ao-vivo.html` | `b-sumula.html` | `c-telao.html` |
| Conceito | O jogo é a transmissão: o placar é um campo com as cores dos dois times, e a divisa anda com o momentum. | O jogo é o jornal do dia seguinte, escrito round a round. | O jogo é o telão da arena, visto da arquibancada. |
| Paleta | Grafite neutro, cor do time em área cheia, rival em cinza quando os matizes batem | Branco, tinta preta e um vermelho | Cor do time de ponta a ponta, preto e branco |
| Fontes | Archivo variável: larga no placar, normal no texto, estreita nas manchetes | Besley e Libre Franklin | Unbounded e Figtree |
| Foto e logo | Foto colorida recortada no rosto, apagada quando o jogador morre no round. Logo sobre placa clara | Uma foto grande em preto e branco com legenda. Logo pequeno | Foto gigante em duotone na cor do time. Sem logo |
| Movimento | A divisa do placar desliza, o round fecha na linha do vencedor | Linhas novas entram no topo | A tela inteira se desloca pro lado de quem domina |

## Por que a A venceu

1. É a única que mostra os dez jogadores, o placar, os rounds e os controles juntos em 1366x768.
2. A divisa do placar transforma o momentum, que era uma pílula de 8px, na coisa mais visível da tela.
3. A cor do time vira área cheia, então cada carreira muda a cara do jogo inteiro.
4. O mesmo desenho desce pras telas de gestão sem virar pôster (C) nem perder emoção (B).
5. Uma fonte só, de 90 KB, cobre placar, tabela e texto no arquivo offline.

Pra trocar depois: as paletas e fontes de B e C estão no `:root` de cada HTML. A troca passa por `src/index.css` e pelos componentes de `src/components/game/`.
