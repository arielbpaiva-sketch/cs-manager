# Changelog

Mudanças do circuito de eventos, simulação e QA de realismo.

## Partida ao vivo
- **Pep talk**: 1×/mapa, só em timeout ou virada de lado; resultado imprevisível (grande ↑/↓, pequeno ↑/↓ ou nada) enviesado pela receptividade do time (coach + moral + psicólogo).
- **Conversar com jogador** (técnico/mental): 1×/mapa, só em timeout/virada.
- **Timeout** atenua levemente o momentum (puxa pra perto de zero, os dois lados).
- **Desempenho in-game** redesenhado em "crescente": momentum por jogador (−10 a +10 = overall ganho/perdido), puxado pelo próprio desempenho na partida + aleatoriedade; craque sofre menos numa má fase; fatores de fora pesam pouco (ex-time, renovação recente).
- Momentum **persiste** de mapa→mapa, jogo→jogo e entre torneios (decaindo conforme o intervalo em dias).
- **Prorrogação (overtime) MR2** ao chegar em 12-12: melhor de 4 (2 CT + 2 TR), vence quem fizer 3; 2-2 joga outra prorrogação.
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
