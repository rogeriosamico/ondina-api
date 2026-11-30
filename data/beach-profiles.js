// Perfis de praia para calibração da classificação de condições.
// Cada perfil modifica o resultado base do classify() com base na direção do swell e maré.
// Praias sem perfil usam apenas o classificador genérico (fallback).
//
// idealSwellDirs: direções que geram boost de +1 nível (se período >= minPeriod)
// badSwellDirs:   direções que geram penalização de -1 nível
// idealTide:      fases de maré que geram boost de +1 nível — ["low", "mid", "high"]
// badTide:        fases de maré que geram penalização de -1 nível
//
// Fase de maré é calculada por nível normalizado no dia (0=baixa, 1=cheia):
//   "low"  → < 25% do range diário
//   "mid"  → 25–75%
//   "high" → > 75%

const BEACH_PROFILES = {

  // ─── Pernambuco ────────────────────────────────────────────────────────────

  // Praia voltada para norte — fundo misto reef + areia (laje no outside + banco de areia)
  // Fontes: Guia Waves, surf-forecast.com, experiência real 14-15/mai/2026
  "Madeiro": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 10,          // swell primário precisa de groundswell para ativar a laje
    minPeriodSecondary: 8,  // swell secundário de N/NE com 8s já trabalha no banco de areia
    badSwellDirs: ["S", "SE"],
    idealTide: ["low", "mid"],  // reef funciona melhor com água mais rasa
    badTide:   ["high"],
  },

  // Praia voltada para leste/nordeste — fundo areia, referência de calibragem do classificador
  // Fontes: geografia de Cabo de Santo Agostinho, calibragem histórica do app
  "Paiva": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],  // banco de areia funciona melhor na meia maré (secando ou enchendo)
    badTide:   ["high"],
  },

  // Vizinha do Paiva, mesma costa SE — beach break de areia
  // Fonte: localização (lat -8.2972, ~4 km ao sul do Paiva), comportamento esperado igual ao Paiva
  "Itapuama": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Costa SE de Ipojuca — mix de ground e windswell, mid tide documentada
  // Fonte: surf-forecast.com, waves.com.br
  "Porto de Galinhas": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
  },

  // Beach break muito consistente, mesma costa SE que Porto de Galinhas
  // Fonte: guia.waves.com.br — SE/E ideal, funciona em quase qualquer maré
  "Maracaípe": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Beach break voltado para SE, inverno como melhor época
  // Fonte: surf-forecast.com — SE ideal, WNW offshore
  "Serrambi": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Beach break de Paulista, costa leste
  // Fonte: localização (lat -7.9508), padrão típico do litoral PE leste
  "Janga": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Próxima a recifes — janela de maré mais estreita que beach break puro
  // Fonte: localização (lat -7.9908), influência dos recifes de Olinda
  "Olinda": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
  },

  // ─── Fernando de Noronha ───────────────────────────────────────────────────

  // Costa norte do arquipélago (Mar de Dentro) — maior tubo do Brasil
  // Fundo areia + rocha; high tide favorece; precisa de swell N/NNW de groundswell pesado
  // Fonte: surf-forecast.com, topologica.co, Guia Waves — temporada nov–abr
  "Cacimba do Padre": {
    idealSwellDirs: ["N", "NO"],
    minPeriod: 12,
    badSwellDirs: ["S", "SE"],
    idealTide: ["high"],
    badTide:   ["low"],
  },

  // Mesma enseada da Cacimba do Padre — orientação e maré idênticas, período ligeiramente menor
  // Fonte: surf-forecast.com, stormrider.surf
  "Praia da Conceição": {
    idealSwellDirs: ["N", "NO"],
    minPeriod: 10,
    badSwellDirs: ["S", "SE"],
    idealTide: ["high"],
    badTide:   ["low"],
  },

  // ─── Rio Grande do Norte ───────────────────────────────────────────────────

  // Costa norte, reef ativa com maré subindo/cheia
  // Fonte: ranchogostoso.com.br. Coordenada: OSM, praia tipo beach (corrigida em 30/11/2026; antes caía em Touros).
  // Revisado em 30/11/2026: no lugar certo a costa também abre para N/NE, então o perfil continua valendo.
  "Tourinhos": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 9,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Beach break voltado para norte, melhor out–dez com chegada de ondulação N/NE
  // Fonte: ranchogostoso.com.br — swell N/NE, melhor outubro a dezembro
  "São Miguel do Gostoso": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Beach break de Natal, costa leste
  // Fonte: surfguru.com.br, localização (lat -5.8906)
  "Ponta Negra": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Beach break de Pipa — SE é a direção documentada como ideal
  // Fonte: guia.waves.com.br (Pipa Amor): SE ideal, WSW offshore
  "Praia do Amor": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Pontal tem reef que funciona melhor com maré subindo/cheia; SE/E no inverno
  // Fonte: surf-forecast.com (Baia Formosa), baiaformosa.com.br
  "Baía Formosa": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // ─── Ceará ─────────────────────────────────────────────────────────────────

  // Beach break voltado para NO/N — melhor dez–abr quando chega swell NE
  // Fonte: vivajeri.com.br, surfline.com
  "Jericoacoara": {
    idealSwellDirs: ["NE", "N"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Costa NO do Ceará — NE ideal confirmado por surf-forecast (Tabinha/Preá), mid tide
  // Fonte: surf-forecast.com (break Tabinha)
  "Preá": {
    idealSwellDirs: ["NE", "N"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
  },

  // Beach break na costa NO do CE, campeonatos regionais de NE swell
  // Fonte: ceara.gov.br. Coordenada: OSM, vila da Taíba (corrigida em 30/11/2026; antes caía perto de Paracuru).
  // Revisado em 30/11/2026: mesma costa voltada para N/NE, perfil mantido.
  "Taíba": {
    idealSwellDirs: ["NE", "N"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Costa NO do CE, mesma exposição de Taíba e Preá; fundo com recifes de coral rente à praia
  // Fonte: surfguru.com.br; visiteflecheiras.com.br e guias locais (piscinas naturais entre os recifes na maré baixa).
  // Coordenada: OSM, vila de Flecheiras (corrigida em 30/11/2026; antes caía em Mundaú, 30 km a oeste).
  // Revisado em 30/11/2026: maré invertida. Na baixa o recife fica exposto (é quando se formam as piscinas),
  // então a onda pede meia maré para cheia. Swell mantido. Não validado em campo.
  "Flecheiras": {
    idealSwellDirs: ["NE", "N"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Beach break de Fortaleza, costa NE do CE — NE swell com WNW offshore
  // Fonte: surf-forecast.com (Praia do Futuro)
  "Praia do Futuro": {
    idealSwellDirs: ["NE", "E"],
    minPeriod: 8,
    badSwellDirs: ["S", "SO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Costa SE do CE (perto da divisa com RN) — SE/E swell, beach break
  // Fonte: surfguru.com.br, localização (lat -4.5219)
  "Canoa Quebrada": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Icapuí, a leste de Canoa Quebrada — reef de pedra numa ponta voltada para leste, ondas rápidas e fortes,
  // para avançados; janela de maré estreita (atenção na maré baixa).
  // Fonte: ondesurfar.com ("Ponta Grossa – Litoral Leste": reef, E/SE, avançado; o site rotula como Beberibe,
  // mas cita a Redonda a 5,7 km, que fica em Icapuí, colada nesta Ponta Grossa), guias regionais.
  // Coordenada: OSM, praia tipo beach em Icapuí (corrigida em 30/11/2026; antes caía 25 km a sudeste, no RN).
  // Revisado em 30/11/2026: perfil mantido.
  "Ponta Grossa": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
  },

  // ─── Alagoas ───────────────────────────────────────────────────────────────

  // Beach break voltado para S/SE — tubos famosos, S swell documentado
  // Fonte: surfline.com, reservasdesurf.org.br
  "Praia do Francês": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Mesma exposição S/SE que Praia do Francês, mais ao norte da costa AL
  // Fonte: surf-forecast.com (Japaratinga) — S/SE, WNW offshore
  "Japaratinga": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // ─── Bahia ─────────────────────────────────────────────────────────────────

  // Principal pico de Itacaré — rápida, oca, intermediário/avançado, SE/E ideal
  // Fonte: essaeminhaonda.com, guia.waves.com.br (Tiririca)
  "Tiririca": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 9,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Principal pico de longboard de Itacaré — protegida do NE, precisa de mais água
  // Fonte: itacare.surf, itacare.com — SE/S ideal, protegida do NE, mid/high tide
  "Engenhoca": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Beach break com bancos de areia em Itacaré — SE/E, similar à Tiririca
  // Fonte: itacare.surf — SE/E, beach break com canais
  "Itacarezinho": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Recifes de coral na costa NE da Bahia — reef prefere maré enchendo/cheia
  // Fonte: surfbahia.com.br, localização (lat -12.5786)
  "Praia do Forte": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Sul da Bahia, costa aberta S/SE — beach break sem proteção
  // Fonte: localização (lat -17.3428), mesmo padrão do litoral sul BA
  "Prado - Corumbau": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // ─── Paraíba ───────────────────────────────────────────────────────────────

  // Beach break de Cabedelo — ESE ideal documentado, WNW offshore
  // Fonte: surf-forecast.com (Intermares)
  "Intermares": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Beach break de João Pessoa — E/SE, 2–4 pés, mid tide
  // Fonte: waves.com.br (Bessa)
  "Bessa": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Costa leste ao norte de JP — windswells e groundswells E/SE; "ondas extensas", etapas do Paraibano de Surf
  // Fonte: padrão do litoral PB leste; Jornal da Paraíba e Sandee (pico de competição).
  // Coordenada: OSM, praia tipo beach em Barra do Mamanguape (corrigida em 30/11/2026; antes caía em Lucena).
  // Revisado em 30/11/2026: no lugar certo a costa continua voltada para E, perfil mantido.
  "Praia de Campina": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Litoral norte da PB (Mataraca), costa voltada para E/ENE — foz do Rio Camaratuba, janela de maré estreita.
  // Picos: Boca da Barra e Mãe Santa. Sede da Seletiva Norte/Nordeste e do Paraibano de Surf em março,
  // apontada pela Federação Paraibana como "a melhor onda" do estado nessa época (temporada de swell N/NE).
  // Fonte: paraibatrip; A União; waves.com.br (mar/2026).
  // Coordenada: OSM, praia tipo beach (corrigida em 30/11/2026; antes caía 10 km para dentro do continente).
  // Revisado em 30/11/2026: a costa é voltada para leste, não para norte — E entra como ideal junto com N/NE.
  "Barra de Camaratuba": {
    idealSwellDirs: ["N", "NE", "E"],
    minPeriod: 9,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
  },

  // ─── Piauí ─────────────────────────────────────────────────────────────────

  // Parnaíba/PI, costa voltada N/NO — fundo rochoso, janela de maré estreita
  // Fonte: surfmappers.com, deltarioparnaiba.com.br — NE swell, kitesurf + surf
  "Pedra do Sal": {
    idealSwellDirs: ["NE", "N"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
  },

  // ─── SP — Ubatuba ────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Ubatuba — Areia + foz de rio no canto direito. Pico mais consistente de Ubatuba, voltado para leste/sudeste — recebe swell de S, SE e E. Canto direito (foz do rio) segura ondas maiores.
  "Itamambuca": {
    idealSwellDirs: ["S", "SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
  },

  // Ubatuba — Areia — beach break forte e tubular. Beach break pesado, voltado para SE. Maré cheia deixa a onda gorda / quebrando no seco.
  "Vermelha do Norte": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Ubatuba — Areia — enseada entre costões. Enseada aberta para sul/sudeste; só quebra com swell de S/SE de período mais longo.
  "Félix": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
  },

  // Ubatuba — Areia — beach break. Pequena praia entre costões ao lado do centro, voltada para SE. Funciona com S/SE, melhor na maré seca/média.
  "Vermelha do Centro": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
  },

  // Ubatuba — Areia — beach break. Vizinha da Vermelha do Centro, voltada para E/SE. Beach break mais tranquilo, bom para longboard em dias menores.
  "Tenório": {
    idealSwellDirs: ["S", "SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
  },

  // Ubatuba — Areia — beach break. Praia urbana e muito frequentada, várias escolas de surf. Recebe S/SE; boa para iniciante/longboard.
  "Praia Grande (Ubatuba)": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 7,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
  },

  // ─── SP — Caraguatatuba / São Sebastião ──────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Caraguatatuba — Areia — praia longa e aberta. Praia longa voltada para leste. Ilhabela bloqueia boa parte do swell de S/SO; funciona com SE/E.
  "Massaguaçu": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["S", "SO"],
    idealTide: ["mid"],
  },

  // São Sebastião — Areia — beach break potente. Um dos picos mais conhecidos do país, voltado para sul. Melhor com swell de S/SO de período longo; já sediou etapas do circuito brasileiro.
  "Maresias": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // São Sebastião — Areia — praia pequena entre costões. Vizinha de Maresias, voltada para sul. Onda forte com swell de S/SO.
  "Paúba": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // São Sebastião — Areia — beach break. Enseada voltada para sul, onda mais tranquila que Maresias; boa para longboard.
  "Boiçucanga": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // São Sebastião — Areia — beach break. Praia voltada para S/SE, recebe bem swell de sul. Canto do Camburizinho mais protegido.
  "Camburi": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // São Sebastião — Areia — beach break. Voltada para sul, ondas de beach break com swell de S/SO.
  "Baleia": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // São Sebastião — Areia — beach break. Praia larga voltada para sul. Ondas menores e mais cheias; boa para iniciante/longboard.
  "Juquehy": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // ─── SP — Baixada Santista ───────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Guarujá — Areia — beach break. Pico mais consistente do Guarujá (selo Bandeira Azul), voltado para S/SE. Recebe praticamente todo swell de sul.
  "Tombo": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Guarujá — Areia — beach break. Praia central do Guarujá, voltada para S/SE. Mais protegida que o Tombo.
  "Pitangueiras": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Guarujá — Areia — enseada pequena. Pequena enseada voltada para sul, vizinha do Tombo. Precisa de swell de S/SO.
  "Guaiúba": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Santos — Areia — dentro da Baía de Santos. Dentro da Baía de Santos, só quebra com swell de S/SO de bom período. Onda pequena, longboard.
  "José Menino": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // São Vicente — Areia — dentro da Baía de Santos. Mesma baía do José Menino, mais exposta no canto da Ilha Porchat. Precisa de swell de S/SO.
  "Itararé": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // ─── RJ — Capital ────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Rio de Janeiro — Areia — esquerda junto à pedra. Pico clássico do Rio, voltado para S/SO. Esquerda junto à pedra do Arpoador com swell de S/SO.
  "Arpoador": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Rio de Janeiro — Areia — beach break. Voltada para sul, entre a Pedra da Gávea e o Vidigal. Onda forte com swell de S/SE.
  "São Conrado": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Rio de Janeiro — Areia — beach break. Praia longa e aberta voltada para sul; o Pepê é o pico mais frequentado da Barra.
  "Barra da Tijuca (Pepê)": {
    idealSwellDirs: ["S", "SE", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Rio de Janeiro — Areia — beach break. Recreio dos Bandeirantes, voltada para sul. Pico mais procurado por longboarders e escolas de surf.
  "Macumba": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Rio de Janeiro — Areia — beach break entre costões. Considerada a onda mais consistente do Rio, voltada para S/SE. Área de proteção ambiental.
  "Prainha": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Rio de Janeiro — Areia — beach break. Vizinha da Prainha, voltada para sul, mais extensa e menos crowd.
  "Grumari": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // ─── RJ — Niterói / Maricá ───────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Niterói — Areia — shorebreak pesado. Uma das ondas mais pesadas do estado, voltada para sul. Shorebreak forte — maré seca deixa quebrando no raso.
  "Itacoatiara": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Niterói — Areia — beach break. Praia longa voltada para sul, ondas mais leves que Itacoatiara.
  "Piratininga": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Maricá — Areia — praia longa e aberta. Praia extensa e exposta voltada para sul; melhor no canto oeste (Pedra do Elefante).
  "Itaipuaçu": {
    idealSwellDirs: ["S", "SE", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Maricá — Areia — beach break forte. Divisa Maricá/Saquarema, voltada para sul. Beach break pesado com swell de S/SE.
  "Jaconé": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // ─── RJ — Região dos Lagos ───────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Saquarema — Areia — beach break de classe mundial. "Maracanã do surf", sede de etapas do Championship Tour. Voltada para S/SE, recebe praticamente qualquer swell de sul.
  "Itaúna": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Saquarema — Areia — junto ao costão da igreja. Ao lado de Itaúna, aos pés da Igreja de Nazaré. Onda um pouco menor e mais protegida.
  "Vila (Saquarema)": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Arraial do Cabo — Areia — praia longa voltada para sul. Voltada para sul/sudoeste, recebe bem swell de S/SO. Água fria (ressurgência).
  "Praia Grande (Arraial)": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // Cabo Frio — Areia — praia urbana. Praia central de Cabo Frio, voltada para leste/sudeste; mais protegida do swell de sul.
  "Praia do Forte (Cabo Frio)": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["SO", "O"],
    idealTide: ["mid"],
  },

  // Cabo Frio — Areia — praia longa voltada para leste. Voltada para leste, funciona com swell de E/SE. Vento NE (comum no verão) é maral aqui.
  "Peró": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["SO", "O"],
    idealTide: ["mid"],
  },

  // Armação dos Búzios — Areia — beach break. Principal pico de Búzios, voltado para sul. Funciona com S/SE.
  "Geribá": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
  },

  // Armação dos Búzios — Areia — beach break. Vizinha de Geribá, voltada para S/SE, menos crowd.
  "Tucuns": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
  },

  // Armação dos Búzios — Areia — enseada aberta para leste. Voltada para leste, recebe swell de E/SE; forte e com correnteza.
  "Brava (Búzios)": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["SO", "O"],
    idealTide: ["mid"],
  },

  // Macaé — Areia — beach break. Pico principal de Macaé, voltado para SE; recebe swell de S/SE/E.
  "Praia do Pecado": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
  },

  // ─── RJ — Costa Verde ────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Paraty (Trindade) — Areia + pedras — canto de praia. Principal onda de Trindade, voltada para sul. Só funciona com swell de S/SE de período mais longo.
  "Cepilho": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
  },

  // ─── Espírito Santo ──────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Linhares — Areia — foz do Rio Doce. Na foz do Rio Doce, voltada para leste. Bancos de areia móveis formam direitas longas.
  "Regência": {
    idealSwellDirs: ["E", "SE", "NE"],
    minPeriod: 8,
    badSwellDirs: ["S", "SO"],
    idealTide: ["mid"],
  },

  // Serra — Areia + laje. Pico mais tradicional da Grande Vitória, voltado para leste.
  "Jacaraípe": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["S", "SO"],
    idealTide: ["mid"],
  },

  // Guarapari — Areia — praia aberta. Dentro do Parque Paulo César Vinha, voltada para SE. Exposta a swell de S/SE/E.
  "Setiba": {
    idealSwellDirs: ["SE", "S", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid"],
  },

  // ─── Paraná ──────────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Matinhos — Areia + pedras (Pico de Matinhos). Pico principal do litoral paranaense, voltado para leste.
  "Matinhos": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Guaratuba — Areia — Prainha. Prainha de Guaratuba, voltada para leste/sudeste.
  "Guaratuba": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Paranaguá — Areia — Praia Grande da ilha. Praia Grande / Praia de Fora, lado leste da ilha, exposta a SE/E.
  "Ilha do Mel": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // ─── Santa Catarina ──────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Itajaí — Areia — beach break. Pico mais forte do litoral norte catarinense, voltado para leste.
  "Praia Brava": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Bombinhas — Areia — praia longa. Praia aberta de Bombinhas, voltada para leste; o canto sul (Canto Grande) protege do vento sul.
  "Mariscal": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Florianópolis — Areia + costão. Pico histórico do surf brasileiro (sediou etapas mundiais nos anos 80/90). Voltada para leste/sudeste.
  "Joaquina": {
    idealSwellDirs: ["SE", "S", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Florianópolis — Areia — beach break. Voltada para leste, recebe bem swell de E/SE.
  "Praia Mole": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Florianópolis — Areia — praia longa. Praia extensa voltada para leste/sudeste, protegida pela Ilha do Campeche em parte.
  "Campeche": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Florianópolis — Areia — beach break. Norte da ilha, voltada para leste. Recebe swell de NE/E/SE.
  "Santinho": {
    idealSwellDirs: ["SE", "E", "NE"],
    minPeriod: 8,
    badSwellDirs: ["O", "SO"],
  },

  // Florianópolis — Areia — praia longa e deserta. Maior praia da ilha (~8 km), voltada para leste, pouco urbanizada.
  "Moçambique": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Florianópolis — Areia — canto protegido. Canto sul do Moçambique, junto ao canal da Lagoa. Mais protegido, bom para iniciante/longboard.
  "Barra da Lagoa": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NE"],
  },

  // Garopaba — Areia + direita no canto do costão. Uma das melhores ondas do sul do Brasil, direita no canto norte com swell de S/SE.
  "Silveira": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NE"],
  },

  // Garopaba — Areia — beach break. Voltada para leste, beach break consistente.
  "Ferrugem": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Imbituba — Areia — enseada. Enseada voltada para leste, canto sul protegido do vento sul.
  "Praia do Rosa": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Imbituba — Areia — esquerda no canto. Praia da Vila, já sediou etapa do circuito mundial. Melhor com swell de S/SE.
  "Vila (Imbituba)": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NE"],
  },

  // ─── Rio Grande do Sul ───────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Torres — Areia + pedras entre os morros. Entre o Morro do Farol e a Guarita, voltada para leste. Sem tábua da Marinha próxima — maré via Open-Meteo.
  "Praia da Cal": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Torres — Areia + pedras (parque da Guarita). Parque da Guarita, voltada para SE; recebe swell de S/SE. Maré via Open-Meteo.
  "Guarita": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
  },

  // Tramandaí — Areia — praia aberta, plataforma de pesca. Litoral norte gaúcho, praia reta voltada para leste. Maré via Open-Meteo.
  "Tramandaí": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE", "O"],
  },

  // Rio Grande — Areia — praia reta e muito extensa. Ao lado dos molhes da Barra de Rio Grande, voltada para SE. Maré via Open-Meteo: a tábua do Porto do Rio Grande (rs01) é mista, com ~8 extremos/dia, e poluiria o gráfico.
  "Cassino": {
    idealSwellDirs: ["SE", "S", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE", "O"],
  },

  // ─── Sergipe / Maranhão ──────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Aracaju — Areia — praia urbana. Orla de Aracaju, voltada para leste/sudeste.
  "Atalaia": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // São Luís — Areia — praia plana. Voltada para norte. Amplitude de maré enorme (~6m): na seca a água recua centenas de metros, por isso badTide low.
  "Calhau": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide:   ["low"],
  },

  // ─── BA — Salvador ───────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Salvador — Reef — laje em frente ao farol. Laje ao lado do Farol, voltada para sul. Precisa de swell de S/SE com período; maré seca expõe a pedra.
  "Farol da Barra": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Salvador — Reef + areia. Voltada para sul, fundo de pedra. Funciona com swell de S/SE.
  "Ondina": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Salvador — Areia — enseada entre pedras. Rio Vermelho, pequena enseada voltada para S/SE. Onda forte e tubular com swell de sul.
  "Buracão": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid"],
  },

  // Salvador — Areia + reef. Voltada para SE, pico tradicional da orla atlântica de Salvador.
  "Jardim de Alah": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // Salvador — Areia — beach break. Piatã, voltada para SE.
  "Placaford": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // Salvador — Areia — beach break. Pico mais consistente de Salvador, voltado para SE/E. Recebe qualquer swell de SE/E.
  "Stella Maris": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // Salvador — Areia — beach break. Vizinha de Stella Maris, voltada para leste/sudeste, consistente.
  "Flamengo": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // Salvador — Reef — perto do farol de Itapuã. Fundo de pedra perto do farol, voltado para SE.
  "Itapuã": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // ─── BA — Litoral Norte ──────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Lauro de Freitas — Areia — beach break. Divisa Salvador/Lauro de Freitas, voltada para leste.
  "Ipitanga": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // Camaçari — Reef + areia. Vila de Arembepe, voltada para leste; arrecifes na beira formam piscinas na maré seca.
  "Arembepe": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Camaçari — Reef — arrecifes paralelos à praia. Voltada para leste, ondas quebram nos arrecifes. Maré seca deixa sem condição.
  "Guarajuba": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Camaçari — Reef. Voltada para leste, pico de reef com swell de SE/E.
  "Itacimirim": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // Mata de São João — Areia — beach break aberto. Voltada para leste, entre o rio e o mar. Beach break exposto.
  "Imbassaí": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // ─── BA — Itacaré ────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Itacaré — Areia — enseada. Primeira praia de surf a partir do centro de Itacaré, voltada para leste. Mais protegida que Tiririca.
  "Resende": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // Itacaré — Areia — enseada com acesso por trilha. Acesso por trilha, voltada para SE. Direita no canto com swell de S/SE.
  "Prainha de Itacaré": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // Itacaré — Areia — beach break. Entre Engenhoca e Itacarezinho, voltada para leste.
  "Havaizinho": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
  },

  // ─── Nordeste — outros ───────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Fernando de Noronha — Areia + reef. Mar de Dentro de Noronha, vizinha da Cacimba do Padre. Mesmo comportamento: swell de N/NO de inverno (dez–mar).
  "Boldró": {
    idealSwellDirs: ["N", "NO"],
    minPeriod: 10,
    badSwellDirs: ["S", "SE"],
    idealTide: ["high"],
    badTide:   ["low"],
  },

  // Paracuru — Reef — laje (Pedra Rachada). Pedra Rachada, voltada para norte/nordeste. Fundo de pedra, melhor com água na meia/cheia.
  "Paracuru": {
    idealSwellDirs: ["NE", "N", "E"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
  },

  // ─── Portugal ──────────────────────────────────────────────────────────────
  // Não validado (baseado em surf guides públicos, sem monitoramento local).

  // Reef/point break de Ericeira — a mais consistente das praias de teste
  // Fonte: surf-forecast.com, guia de Ericeira — NO/O ideal, offshore de leste, funciona em quase toda maré
  "Ribeira d'Ilhas": {
    idealSwellDirs: ["NO", "O"],
    minPeriod: 10,
    idealTide: ["mid"],
  },

  // Beach break de Peniche — um dos barrels mais fortes da Europa
  // Fonte: surf-forecast.com, reservasdesurf — S/SO/O ideal, swell muito de N fica na sombra
  "Supertubos": {
    idealSwellDirs: ["SO", "O"],
    minPeriod: 9,
    badSwellDirs: ["NO"],
    idealTide: ["mid"],
  },

  // Big-wave spot amplificado pelo Canhão da Nazaré — ver ressalva em DISCOVERY_PORTUGAL.md/BEACHES.md
  // Fonte: surfline.com, praiadonorte.pt — NO, período longo, maré baixa
  "Nazaré": {
    idealSwellDirs: ["NO"],
    minPeriod: 14,
    idealTide: ["low"],
  },

  // Beach break grande e versátil de Colares — a mais consistente da região, absorve swell de várias direções
  // Fonte: surf-forecast.com, wannasurf — NO/O ideal, offshore de leste, várias escolas de surf na praia
  "Praia Grande": {
    idealSwellDirs: ["NO", "O"],
    minPeriod: 8,
    idealTide: ["mid"],
  },

  // Vizinha da Praia Grande, mais protegida — perfil clássico de iniciante/longboard, várias escolas de surf
  // Fonte: surf-forecast.com, guias de escolas de surf de Sintra — NO/O ideal, funciona bem em maré baixa/média
  "Praia das Maçãs": {
    idealSwellDirs: ["NO", "O"],
    minPeriod: 8,
    idealTide: ["low", "mid"],
  },

  // Beach break protegido por falésias ao norte de Colares — bom para longboard/iniciante, escola de surf local
  // Fonte: surf-forecast.com, wannasurf — NO/O ideal, mid tide evita expor pedras do banco
  "Praia do Magoito": {
    idealSwellDirs: ["NO", "O"],
    minPeriod: 8,
    idealTide: ["mid"],
  },

  // ─── Holanda ───────────────────────────────────────────────────────────────
  // Não validado (baseado em surf guides públicos, sem monitoramento local).

  // Beach/pier break do Mar do Norte — swell curto de windswell local, não groundswell atlântico
  // Fonte: surf-forecast.com (Scheveningen Pier) — NO ideal, offshore de SE, melhor perto da maré cheia
  "Scheveningen": {
    idealSwellDirs: ["NO"],
    minPeriod: 6,
    idealTide: ["high"],
  },

};

module.exports = { BEACH_PROFILES };
