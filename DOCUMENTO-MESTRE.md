# ÉDEN — A ESCALADA
## Documento-mestre de criação do jogo (do zero)

Este documento instrui a criação completa do jogo. Implementar exatamente como descrito, na ordem das seções. Valores numéricos são os oficiais. Nenhum sistema fora deste documento deve ser inventado; nenhuma regra aqui pode ser simplificada sem ordem expressa.

---

## 1. CONCEITO

RPG mobile vertical (9:16), navegação por menus e ambientes, fantasia sombria. Dez portões levam a uma única Torre compartilhada. Despertados sobem andares, ganham poder e atraem Constelações que os observam e patrocinam. A primeira demonstração vai até o **andar 10**, com o Rei Goblin como ápice do tutorial.

**Dois mundos, dois ritmos:**
- **Dentro da Torre = pressão.** Combate, loot bruto, matéria-prima, patronos, fôlego descendo. Acampamento recupera pouco. O jogador decide: mais um andar ou volto?
- **Fora da Torre = decisão.** Loja, herbalista, alquimista, guilda, taberna, NPCs. Matéria-prima vira poder; ouro vaza todo dia.
- **Ciclo central:** subir → pegar recurso → sair → converter em poder → subir mais alto. A Torre dá o que só ela tem; fora é o único lugar onde isso vira força.

**Direção de arte:** fantasia sombria, névoa, neve, pedra e ouro envelhecido, serifada nos títulos, laranja brasa nos destaques. Nada colorido, nada fofo. Mapa geral 2D isométrico de paisagem única e orgânica (construções, floresta, montanha, área de caça na mesma cena), pontos de toque com brasão e nome em serifada; tocar num lugar abre cena detalhada daquele lugar. Imagem central do mapa é intocável, proporção 9:16.

## 2. ESTRUTURA DE TELAS E NAVEGAÇÃO

### Tela de título
Torre negra em névoa/neve, "ÉDEN" em pedra serifada com contorno dourado, subtítulo "DEZ PORTÕES · UMA TORRE", botões em brasão de pedra e ferro: Novo jogo (brasa), Carregar jogo, Configurações, Sobre o jogo. Menu centralizado, coluna começando logo abaixo do meio, tela cheia de ponta a ponta.

### Barra inferior — 4 ícones fixos
**Local · Guilda · Ficha · Social.** Mesma ordem e posição em toda tela; ícone + rótulo de uma palavra; ativo em laranja preenchido, inativo apagado; alvo de toque mínimo 48dp. Barra some só em combate e telas de foco total.

**Regras de navegação (inegociáveis):**
1. Cada aba guarda sua própria pilha de telas. **Voltar = tela anterior, sempre.** Nunca volta pro início.
2. Bolinha de aviso só quando há ação esperando (missão nova, ponto pra gastar, correio, encomenda vencendo). Some ao resolver.
3. Nenhum botão leva a tela sem ação. Informação de leitura mora na Ficha.
4. Dentro de andar não concluído: Guilda e Social com cadeado discreto → confirmação de saída (seção 3). Local e Ficha sempre funcionam.

### LOCAL — "Onde estou e pra onde vou?"
Tela inicial; muda conforme o mundo.
- **Fora da Torre:** opções empilhadas — **Entrar na Torre** (destaque; andar atual/próximo, recompensa escrita, estado desafio/habitat), **Loja**, **Herbalista**, **Alquimista**, **Negócios**, **Rupturas fora da Torre**. Topo mostra relógio do jogo (dia/noite) e fôlego.
- **Dentro de um andar:** mapa do andar com pontos de toque do habitat (floresta, montanha, caça, acampamento, banca de matéria-prima) e botão **Sair da Torre** com custo visível.

### GUILDA — "O que esperam de mim hoje?"
- Quadro de missões: 5/dia, objetivo, prazo, recompensa (patrono 10–30, ouro, reputação), Aceitar; aceita mostra progresso e Entregar quando completa.
- Reputação e rank: barra, rank atual, o que o próximo libera.
- Companheiros: recrutar mostrando 3 candidatos, escolher 1, custo de manutenção.
- Treinamento de atributo pagando patrono em curva (seção 7).
- Encomendas com prazo; expirar perde reputação.

### FICHA — "Quem sou e como fico mais forte?"
- **Atributos:** Força, Agilidade, Vigor, Mente, Presença, Mana — valor, treinar com custo da curva, efeito visível de cada um (Vigor → fôlego máximo e recuperação).
- **Habilidades:** agrupadas por tipo (ataque, defesa, magia, suporte), ordenadas por nível; aprendidas, disponíveis (custo em patrono), bloqueadas com motivo; equipar/reordenar as da barra de combate.
- **Equipamentos:** boneco com espaços; tocar mostra peças que servem com diferença em verde/vermelho; equipar, desequipar, reparar.
- **Mochila:** matéria-prima, consumíveis (usar direto daqui), itens de missão.
- **Constelações que te observam:** nome, motivação, opinião, o que oferecem; aceitar/recusar patrocínio.
- **Vínculos:** NPCs e companheiros, opinião −100 a +100, histórico curto.
- **Resumo de poder:** DPS, HP efetivo, fôlego máximo.

### SOCIAL — "Com quem jogo e o que está acontecendo?"
- Ranking de escaladores (posição do jogador, nomes acima/abaixo).
- NPCs conhecidos: onde encontrar, opinião, último favor; cartão com ações.
- Rumores do mundo com ação ligada quando houver.
- Correio: cartas e recompensas pra coletar.
- Registro de feitos: andares, chefes, primeiras vezes.

## 3. TRANSIÇÃO DENTRO/FORA DA TORRE

Sair da Torre não é instantâneo: é decisão pesada.
1. Dentro de andar não concluído, tocar em Guilda/Social (ou Sair) abre **confirmação de saída**: andar atual, o que leva (matéria-prima e patronos da entrada), custo, botões **Permanecer** (destaque) e **Sair da Torre**.
2. **Custo de sair:** fôlego **10 + andar** (andar 1 = 11, 10 = 20, 50 = 60) e relógio avança **2 horas**. Sem fôlego suficiente, sai mesmo assim e chega zerado com aviso "Você voltou exausto".
3. **Andar concluído vira habitat:** entrar/sair livre, sem custo nem confirmação.
4. **Tela de passagem** de 1,5s nos dois sentidos ("Descendo da Torre… andar X → fora" / "Subindo… fora → andar X"), fade escuro. Nunca troca seca de mundo.
5. Reentrar em andar não concluído reinicia a expedição (mobs/coletas resetam); o que foi levado pra fora fica com o jogador.

## 4. TEMPO, NECESSIDADES E FÔLEGO

- **Relógio por ação:** cada ação consome minutos; dia clareia, noite escurece e os lugares fecham por horário (taberna fecha a noite dormindo; lojas têm horário). Dormir na taberna restaura tudo e vira o dia; desmaiar de exaustão custa parte do ouro.
- **Necessidades:** sono, fome e sede sobem com o tempo e o esforço; em faixas altas penalizam atributos e fôlego; comer/beber/dormir resolve. Avisos pelo canal único (seção 9).
- **Fôlego:** gasto em minerar, caçar, cortar, viajar e sair da Torre.
  - Teto é teto: `fôlego = min(fôlego + ganho, fôlegoMáximo)` em toda soma.
  - `fôlegoMáximo = 80 + (Vigor × 4)` (Vigor 5 = 100; 10 = 120; 20 = 160). Subir Vigor aumenta o tanque na hora, proporcional.
  - Descanso recupera `20 + (Vigor × 2)`; dormir a noite inteira restaura 100%.
  - Barra mostra atual/máximo sempre coerentes.

## 5. COMBATE — DOIS RITMOS (não unificar)

### 5.1 Combate rápido de farm (campo de caça/coleta)
Botões de ação direta (Golpear, habilidade), dano previsível, resolve em segundos, opção de repetir. Não precisa ser emocionante: precisa ser rápido e legível. Mobs de caça (hiena, javali) e coleta vivem aqui.

### 5.2 Combate em tempo real por postura (conclusões de andar e caçadores humanos)
Exclusivo das conclusões de andar; depois de concluídos, só guerreiros, ladinos e bandos de ladrões que atacam em viagem usam tempo real.

**Mecânica central:** cada mob tem 3 prints — **postura convencional** → **postura de mudança** (indica o tipo de movimento) → **conclusão** → volta à convencional.
- Ataque padrão: dano por segundo automático, sem mudar postura.
- Ao começar a postura especial, o DPS padrão **pausa**; na conclusão, o dano especial aterrissa de uma vez.
- **Especial = DPS padrão do mob × tempo da postura + bônus de 10–25%.** Nunca muito acima.
- **Tempos de postura:** rápido 0,7–0,9s · pesado 1,4–1,8s com conclusão rápida · acúmulo/reflexão 1,2–1,6s · recuperação 0,5–1s · **nunca abaixo de 0,6s**, nem em andares altos. Sinal sonoro curto na troca de postura.
- **Botões do jogador, posições fixas (memória muscular):** ATAQUE, DEFESA FÍSICA, ATQ. MÁGICO, BARREIRA em grade 2×2 na zona do polegar; habilidades da classe em linha acima, com tempo de carregamento próprio por classe. Custo de mana visível no botão. Botão da resposta certa brilha na cor do tipo de ataque; borda da tela pulsa na cor quando a postura muda.
- **Interface vertical em 3 zonas fixas:** inimigo + nome + HP em cima; HP/mana do jogador juntos no meio; botões embaixo. Posições nunca mudam.
- **Lapidação:** transição de postura fade/deslize 150ms; hitstop 50–80ms no impacto; número de dano flutuante 600ms; flash branco 80ms no mob; tremida proporcional (leve 2px, pesado 6px, 120ms); botão afunda e brilha com cooldown visual; sons distintos pra acerto, defesa certa, defesa quebrada, troca de postura; texto da postura pequeno, colado abaixo do HP do mob.

**Cadeia goblin (posturas e respostas):**
- **Goblin leve:** ataque rápido → defesa física. Muda de postura cada vez mais seguido.
- **Goblin pesado:** ataque pesado quebra defesa física → só barreira (defesa mágica, gasta mana). Mudança lenta, conclusão rápida.
- **Goblin paladino:** acúmulo — dano recebido durante a mudança volta na conclusão a **1,5×, teto 18**; se o HP zerar durante a postura, morre normalmente. Resposta: parar de bater.
- **Goblin xamã:** reflexão — físico é repelido devolvendo parte do dano; só ATQ. MÁGICO funciona durante a postura.
- **Goblin Brutamontes** (andar 5+): mistura rápido + pesado, mais rápido e blindado.
- **Rei Goblin:** alterna as 4 posturas, prints separados por movimento (rápido = cajado pra cima; pesado = cajado com as duas mãos em giro; acúmulo = braços cruzados com cajado na frente; reflexão = cajado erguido com barreira), cada um com frame de conclusão.
- **Humanos (viagem):** ladino = finta e corte rápido, defesa física só reduz, resposta é atacar durante a mudança pra interromper; guerreiro = escudo e espada, quebra parcial, escudo levantado reduz físico recebido; bando de ladrões = 4 membros, HP único, membros caem 4→3→2→1 conforme conclusões bem defendidas e o DPS padrão cai junto.

**Balanceamento (regras permanentes):**
- DPS = dano × golpes/s × (1 + crítico × (multiplicador − 1)).
- TTK por papel: comum 4–8s · elite 15–20s · chefe 45–90s/fase. HP = DPS do jogador × TTK alvo.
- Mob comum leva 20–30s pra matar o jogador sem defesa; chefe, 15–25s.
- Curvas casadas: dano do jogador, HP e dano dos mobs crescem 2,5–3,5%/andar, mesma taxa. Dificuldade sobe por mecânica/combinação, não por número.
- Mob que ensina postura sobrevive pra mostrá-la pelo menos 2 vezes.
- Defesa do mob visível quando o dano varia por mob.

**Tabela da cadeia goblin** (referência: jogador HP 40, golpe ~9, ~1 golpe/s):
| Mob | HP | DPS padrão | Especial | Postura | TTK |
|---|---|---|---|---|---|
| Leve | 45 | 1,5/s | rápido 4 | 0,8s | ~5s |
| Pesado | 80 | 1,2/s | pesado 8, quebra def. física | 1,6s | ~9s |
| Xamã | 70 | 1,0/s | reflexão: físico repelido 50% | 1,4s | ~8s |
| Paladino | 110 | 1,3/s | acúmulo 1,5×, teto 18 | 1,5s | ~12s |
| Rei Goblin | 450 | 2,0/s | alterna as 4, especiais +20% | por tipo | ~50s |

**Progressão até o andar 10:** andar 1 = leve, pesado, xamã, hiena (uma resposta por vez; áreas Bosque/Montanha/Floresta abandonada em qualquer ordem, Reino Goblin travado até concluir as outras; versão não concluída só tem acampamento + áreas de combate, sem reino/forja/loja). Andares 2–4 misturam e adicionam paladino. Andar 5+ goblins novos e Brutamontes. Andar 10 = Rei Goblin, exame do tutorial. Desbloqueios: concluir o 1º abre loja+taberna fora; forja andares 2–3; guilda ~5º.

## 6. MUNDO FORA DA TORRE — LUGARES E DINÂMICAS PRÓPRIAS

Cada lugar tem dinâmica própria, não lista igual:
- **Loja de equipamentos** (ouro): armas/armaduras/acessórios prontos; comum do andar 150–400 ouros, melhor da loja = 3–6 dias de ganho médio; vender item = 40% do preço; reparo = 10% do valor.
- **Herbalista** (ouro): compra rápida em 2 toques — poção comum 15, forte 40, antídoto 25; ervas contra males futuros (veneno, queimadura, corrosão) como preparação.
- **Alquimista** (ouro): serviço — escolher matéria-prima → transmutação (comum 30 + ingredientes; especial 80 + ingredientes); reagentes 20–60.
- **Forja:** minério → equipamento; encomenda com prazo que expira se não entregar.
- **Taberna:** quarto 12 ouros (dormir, restaura tudo), refeição 6, descanso curto 4; rumores dos próximos andares.
- **Negócios:** encomendas ativas com prazo, venda de matéria-prima a 100% do preço tabelado, conversão patrono → ouro.
- **Mineração/coleta:** veios por profundidade com tiers de minério (pedra/carvão → cobre/estanho → ferro/chumbo → prata/tungstênio → ouro/platina → obsidiana/cristal → mithril/oricalco → adamantita/titânio → mítico + gemas), picareta como trava de tier, fundição e venda.
- Preços sobem 3% por andar concluído.

## 7. SISTEMA MONETÁRIO — PATRONO E OURO

- **Patrono** (dentro da Torre, moeda vital): compra/aumenta habilidade e paga serviços internos. **Nunca comprável com ouro, nunca farmável por repetição, nunca gerado fora da Torre.**
- **Ouro** (fora): loja, herbalista, alquimista, taberna, reparos, custo de viver.
- **Matéria-prima** não é moeda: vende por ouro, entrega em encomenda, ou vira ingrediente.
- **Conversão num sentido só:** 1 patrono = 8 ouros. Ouro → patrono proibido, sem nenhuma tela/NPC/item que faça isso.

**Patrono entra por feito, com teto:**
| Fonte | Patrono |
|---|---|
| Concluir andar (1ª vez) | 50 + (andar × 10) |
| Derrotar chefe do andar | 40 + (andar × 8) |
| 1ª vez de cada tipo de mob | 5 |
| Missão de guilda | 10–30 |
| Encomenda no prazo | 8–20 |
Mob repetido não dá patrono. Missão repetível cai no dia: 100% → 60% → 35% → 20%; zera ao dormir.

**Patrono sai em habilidade, curva crescente por nível** (cada habilidade sobe separadamente):
| Nível | 1 | 2 | 3 | 4 | 5 | 6+ |
|---|---|---|---|---|---|---|
| Custo | 10 | 25 | 55 | 110 | 200 | dobra |
Treinar atributo usa a mesma lógica de curva. Serviços internos: acampamento 3, reparo de emergência 5, oferenda à constelação valor livre (mín. 1). Sem desconto nem reembolso.

**Ouro entra:** venda de matéria-prima 100% do tabelado; item 40%; missão externa valor fixo; conversão 1 patrono = 8.
**Ouro sai:** lojas (seção 6) + custo de viver diário (quarto 12 + comida 6 = 18 mínimo natural).
**Regras:** custo de habilidade cresce mais rápido que ganho de patrono/andar; saldo nunca negativo (compra recusada com aviso); toda entrada/saída de moeda avisa no canal único ("+30 patronos", "−12 ouros").

## 8. PERSONAGEM, CLASSES E CONSTELAÇÕES

- **Rank F–SSS** (qualidade) separado de **classe** (profissão/especialidade). Poder total cresce ~×1,35 por rank (F→SSS ≈ ×11), com orçamento comum: equipamento, constelação, guilda, traços e buffs somam sobre a mesma base, sem empilhamento multiplicativo.
- **Classes variam as habilidades** acima dos botões básicos: mago mais versatilidade, guerreiro três ataques com tempos de carga diferentes. Mana no atributo; energias adicionais (aura) são fase futura, fora desta versão.
- **Constelações** observam com motivações próprias (status, entretenimento, aposta, esperança de um fim), opinião sobre o jogador e ofertas de patrocínio com termos claros de ganho/perda. Ficam na Ficha.
- **NPCs fixos** por lugar (campo, montanha, floresta, guilda, reino, taberna, loja) com função, serviço, horário ligado ao ciclo dia/noite e diálogo com afinidade.

## 9. INTERFACE — REGRAS PERMANENTES

1. **Canal único de avisos (toast):** nenhum sistema desenha texto flutuante por conta própria. Fila com um aviso visível por vez (máx. dois de tipos diferentes), posição fixa abaixo do topo, vida 1,8s (entrada 150ms, saída 200ms), sem duplicar (mesmo aviso renova o tempo), ganhos repetidos somados, cor por tipo (ganho dourado/verde, gasto neutro, alerta âmbar, erro vermelho suave), fundo escuro semitransparente, erro/alerta furam a fila, nada de texto sobre botão ou arte.
2. **Pré-carregamento de cenas:** ao abrir o mapa do andar, carregar em segundo plano as imagens de todos os lugares do andar e manter em cache; tocar num destino pré-carrega antes da confirmação. Troca de tela com fade 200–300ms; se a imagem atrasar, fundo provisório com nome do lugar em serifada — nunca tela preta com botões flutuando; botões só aparecem junto com a cena. Artes comprimidas pro tamanho real de exibição (máx. 1080px de largura, formato leve).
3. **Memória muscular:** posições de botões nunca mudam entre telas do mesmo tipo; ação frequente em 1 toque; autosave a cada ação; retomar no meio do combate após fechar.
4. **Todo número explicável:** tocar/segurar num valor mostra de onde ele vem (dano, preço, custo).

## 10. ORDEM DE CONSTRUÇÃO

1. Núcleo: telas, barra inferior com pilhas por aba, canal de avisos, autosave.
2. Tempo/dia-noite, necessidades, fôlego, taberna.
3. Local fora da Torre: loja, herbalista, alquimista, negócios, monetário completo.
4. Andar 1: mapa, áreas, acampamento, combate rápido de farm, coleta/mineração.
5. Combate por postura + cadeia goblin + arena de teste separada da campanha.
6. Transição dentro/fora com custo e confirmação; habitat.
7. Guilda: missões, reputação, companheiros, treinamento.
8. Ficha completa: atributos, habilidades, equipamentos, constelações, vínculos.
9. Social: ranking, NPCs, rumores, correio, feitos.
10. Andares 2–10 na progressão da seção 5; Rei Goblin no 10.
11. Lapidação: game feel da seção 5.2, sons, transições.

## 11. CRITÉRIOS DE PRONTO (testáveis)

- Voltar sempre volta um passo, em qualquer aba; trocar de aba preserva a tela.
- Dentro de andar não concluído, Guilda/Social abrem confirmação de saída com custo — nunca teleportam.
- Apertar botão sem fôlego 5 vezes = um aviso só; entrar em 3 lugares seguidos sem tela preta.
- Fôlego nunca passa do máximo; Vigor maior = tanque maior e recuperação maior, visível.
- Nenhum caminho converte ouro em patrono; repetir o mesmo mob 20 vezes gera zero patrono.
- Concluir o andar 1 rende pra primeira habilidade e sobra pouco.
- Rei Goblin dura ~50s mostrando as 4 posturas; paladino devolve no máximo 18; xamã reflete pelo menos 2 vezes antes de morrer; nenhuma postura abaixo de 0,6s.
- Cada ícone inferior abre tela onde se age em no máximo 2 toques; nenhuma tela é só texto descritivo.
