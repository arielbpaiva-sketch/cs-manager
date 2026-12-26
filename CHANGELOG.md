# Changelog

Mudanças do circuito de eventos, simulação e QA de realismo.

## Em teste: todas as eras de 2012 a 2026
- **15 temporadas jogáveis**, de 2012 a 2026, com 28 a 32 times em cada uma. Escalação, idade, tempo de casa e técnico (quando o time tinha um) seguem o principal campeonato daquele ano.
- **Habilidade por ano**: o mesmo jogador tem nível e perfil diferentes em cada temporada. Cada atributo sobe ou desce conforme o estilo real dele.
- **Calendário de verdade**: os torneios de cada ano com data, cidade e prêmio. A carreira que passa de um ano pro outro usa o circuito do ano novo; depois de 2026, repete o de 2026. Ano com poucos torneios foi completado com eventos dos anos vizinhos.
- **Nenhum torneio some mais**: no calendário antigo, eventos com datas sobrepostas eram pulados. Agora um só começa depois que o outro termina.
- **Fotos novas em alta**, com mais de uma por jogador quando existe: aparece a mais próxima do ano em que o jogo está.
- **Logos em alta** para 161 dos 166 times.
- Saves antigos continuam abrindo, com os atributos que já tinham.

## v2.1 — Financeiro, patrocínios e caixa de entrada
- **Nova aba Financeiro**: para onde vai e de onde vem o dinheiro. Extrato de caixa, projeção dos próximos 6 meses (com detalhe de despesas: folha × staff/operação), fluxo de caixa e a **divisão de premiação por jogador** (a % de premiação e de lucro do contrato de cada um).
- **Patrocínios de verdade**: a diretoria fecha contratos com marcas reais do cenário, e o valor acompanha o prestígio e o momento do time. Cada patrocinador tem a sua **exigência** — pode querer que você dispute os Majors, brigue por títulos, reforce o elenco com um perfil específico ou segure o seu craque. Corresponder mantém a parceria firme; **decepcionar pode custar o contrato**.
- **Receita de adesivos do Major** e premiações maiores: participar e vencer os grandes agora pesa no caixa.
- **Eventos aleatórios reformulados**: mais raros e imprevisíveis, com muito mais variedade — dinheiro, vestiário, lesões, mercado, imprensa e uns easter eggs, incluindo **gastos inesperados**.
- **Infraestrutura com tempo realista**: a obra demora conforme o que se melhora e o nível — uma gaming house de nível alto leva muito mais que contratar um nutricionista.
- **Caixa de entrada repaginada**: cada notícia tem cara própria e vira **matéria** ao abrir (estilo HLTV/dust2) — resultados de campeonato viram recap, transferências viram matéria com ficha do jogador, financeiro vira memorando, e por aí vai.
- **Correção**: bug que fazia o time ficar **um ano sim, um ano não sem calendário** (a virada de ano era pulada quando um torneio terminava em janeiro).

## v2.0 — Feedback do 2º playtest
- **Bandeiras dos jogadores** voltam a aparecer no Windows (fonte de bandeiras embutida).
- **Negociação de contrato reformulada**, tudo na própria tela: campos abrem no ideal do jogador, ele avalia o **pacote inteiro** (dá pra pagar menos num campo e compensar em outro) e responde na hora com contraproposta; **empacar ou insistir na pechincha esgota a paciência** dele (pode desistir). Craque de ego alto não abre mão do salário; a **multa** vira indenização (quanto maior, mais seguro ele fica); a **duração** ideal mistura idade × qualidade × potencial (velho tende a preferir contrato longo, craque/jovem prefere curto). O "contentamento" aparece como estimativa, sem número exato.
- **Cláusula de rescisão paga** = liberação instantânea e já cai na negociação de contrato.
- **Vantagem de lado (CT/TR)** agora conta no round + **comparativo do adversário** na tela pré-partida.
- **Overtime** corrigido: fecha em 16 (MR3), não em 15.
- **Conversa/pep** recarregam a cada parada e a conversa **nem sempre ajuda** (depende do jogador, da relação e do momento).
- **Onboarding sempre disponível**: um "?" em cada aba e em cada card de Táticas explica o que dá pra fazer ali.
- Vários ajustes de UX: máscara de milhar nos valores, momentum mais claro (pende pro lado do time com seta), tooltips de "Forma" e dos ícones de conversa.

## Partida ao vivo
- **Pep talk**: recarrega a cada parada (timeout / virada de lado); resultado imprevisível (grande ↑/↓, pequeno ↑/↓ ou nada) enviesado pela receptividade do time (coach + moral + psicólogo).
- **Conversar com jogador** (técnico/mental): recarrega a cada parada; **nem sempre ajuda** — a receptividade depende do jogador (ego/traços), do time, da relação (moral/frustração/vontade de sair), do momento e de aleatoriedade, e uma conversa malsucedida ainda aumenta a frustração dele.
- **Timeout** atenua levemente o momentum (puxa pra perto de zero, os dois lados).
- **Desempenho in-game** redesenhado em "crescente": momentum por jogador (−10 a +10 = overall ganho/perdido), puxado pelo próprio desempenho na partida + aleatoriedade; craque sofre menos numa má fase; fatores de fora pesam pouco (ex-time, renovação recente).
- Momentum **persiste** de mapa→mapa, jogo→jogo e entre torneios (decaindo conforme o intervalo em dias).
- **Vantagem de lado (CT/TR)** afeta o round: cada mapa tem um viés natural e a composição do time puxa para ataque ou defesa; visível como aproveitamento estimado por lado.
- **Prorrogação (overtime) MR3** ao chegar em 12-12: melhor de 6 (3 CT + 3 TR), vence quem fizer 4 (o mapa fecha em 16); 3-3 joga outra prorrogação.
- Tabela de **KDA da partida ordenada por abates** (decrescente) naquele mapa.

## Torneios
- **Registro de line-up por torneio**: menos de 5 jogadores = eliminação automática; mais de 5 = você escolhe os 5; os escolhidos ficam travados no evento.
- **Simulação completa da IA**: eventos sem o usuário rodam o suíço + playoff inteiro, com colocação, pontos por tier e KDA/rating por jogador.
- **Hub do evento redesenhado**: playoffs no topo, grade suíça verde/vermelha, highlights de times e jogadores quentes/frios, feed de mídia (zebras, classificações, eliminações, campeão); linhas de jogador clicáveis abrem o histórico.

## Jogadores
- **Histórico de carreira** perpétuo (KDA/rating por evento) para todos os jogadores + aba **Histórico** na ficha.
- **Aposentadoria** por idade (não há mais jogadores de 40+ anos) + **geração anual de jovens promessas**; nomes nunca se repetem (inclusive de aposentados).
- **Agente livre encostado** enferruja (perde overall mais rápido) e sai de cena: 30+ anos em 1-2 anos sem time, <25 em 3-4; promessa jovem ainda evolui sem time, a ~metade do ritmo de quem tem time.

## Mercado & Economia
- **Mercado da IA ativo**: orgs compram/vendem, promovem jovens da base e roubam estrelas de times mais fracos; vontades de jogadores (renovar, sair, aceitar proposta) em todos os times.
- **A IA faz propostas pelos jogadores do usuário** (pausa o calendário; você aceita ou recusa — recusar quem quer sair aumenta a insatisfação).
- **Orçamentos iniciais realistas** por organização (estimativas por backing: do topo ~40M aos pequenos ~1,2M; spread ~33×).
- **Inflação de caixa estancada**: folha a 100% + overhead operacional; orgs fracas operam no vermelho (sem fechar).
- **Valor de mercado** baseado em overall + momentum do jogador + dinheiro disponível no mercado + últimas negociações; fees de transferência mais caros e realistas.
- **Negociações pausam o tempo**: quando o clube/jogador responde (ou libera o jogador), o calendário trava para você responder na hora — vale para transferências e contratos.
- **Decisão de contrato por preferência** (não aleatória): o jogador pesa o pacote inteiro (salário, anos, % premiação, % lucro) conforme o perfil — jovem/veterano tendem a priorizar premiação, ego alto prioriza salário — e conforme a situação: time comprador que briga por título e elenco forte (futuros companheiros) atraem; química alta no time atual e estar num time melhor seguram. Dá pra compensar salário baixo com premiação/duração, mas só se bater na preferência dele.

## Ranking
- **Janela móvel de 12 meses** (pontos param de inflar; o topo renova).
- **Normalizado**: líder sempre com 1000 pontos, os demais relativos a ele.
- **Variação de posição (▲/▼)** exibida após cada torneio (minor ou grande).

## Infraestrutura
- Melhorias agora **levam meses de obra** (~6 a ~17, escalando com o nível).
- A infra **se desgasta** com o tempo e **cai de nível** se largada; botão de **manutenção** (🔧) renova a conservação; barra de conservação na tela.

## Saúde do código
- **Cap** em histórico de carreira e de títulos (save não incha mais).
- **Rating unificado** numa única fórmula, faixa realista (0.60–1.40).
- **Ego** dos jogadores com mean-reversion (volta ao patamar natural; não infla mais).

---

### Pendências conhecidas (fora de escopo)
- Sem mecânica de **fechamento/substituição** de organizações falidas — orgs no vermelho ficam congeladas no mercado, mas não somem.
- `npm run build` tem erros de tipo **pré-existentes** (componentes de template shadcn + indexação no PlayerCard/Elenco); o dev server (Vite/HMR) não é afetado.
