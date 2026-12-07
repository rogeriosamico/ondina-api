// Perfis de praia para calibração da classificação de condições.
// Cada perfil modifica o resultado base do classify() com base na direção do swell e maré.
// Praias sem perfil usam apenas o classificador genérico (fallback).
//
// idealSwellDirs: direções que geram boost de +1 nível (se período >= minPeriod)
// badSwellDirs:   direções que geram penalização de -1 nível
// idealTide:      fases de maré que geram boost de +1 nível — ["low", "mid", "high"]
// badTide:        fases de maré que geram penalização de -1 nível
// offshoreDirs:   de onde sopra o terral naquela praia (obrigatório; decide se o vento melhora ou piora)
// heights:        tamanho da onda naquela praia, em metros (obrigatório): abaixo de `flat` é Flat,
//                 a partir de `marola` é Bom, a partir de `bom` é Storm (passou do que a praia segura)
//
// Fase de maré é calculada por nível normalizado no dia (0=baixa, 1=cheia):
//   "low"  → < 25% do range diário
//   "mid"  → 25–75%
//   "high" → > 75%

const BEACH_PROFILES = {

  // ─── Pernambuco ────────────────────────────────────────────────────────────

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (mondo.surf, pipanoticias.com.br, surfergalaxy.com); maré (mondo.surf, pipanoticias.com.br, surfergalaxy.com, charlieonthemove.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Madeiro": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 10,          // swell primário precisa de groundswell para ativar a laje
    minPeriodSecondary: 8,  // swell secundário de N/NE com 8s já trabalha no banco de areia
    badSwellDirs: ["S", "SE"],
    idealTide: ["low", "mid"],  // reef funciona melhor com água mais rasa
    badTide:   ["high"],
    offshoreDirs: ["SE", "S"],
    heights: { flat: 0.55, marola: 0.75, bom: 1.8 },
  },

  // Praia voltada para leste/nordeste — fundo areia, referência de calibragem do classificador
  // Fontes: geografia de Cabo de Santo Agostinho, calibragem histórica do app
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Paiva": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],  // banco de areia funciona melhor na meia maré (secando ou enchendo)
    badTide:   ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Vizinha do Paiva, mesma costa SE — beach break de areia
  // Fonte: localização (lat -8.2972, ~4 km ao sul do Paiva), comportamento esperado igual ao Paiva
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Itapuama": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Porto de Galinhas": {
    idealSwellDirs: ["SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    badTide: ["low", "high"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (waves.com.br, enter.travel, surf-forecast.com, surf.visitbrasil.com); maré (surf-forecast.com, surf.visitbrasil.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Maracaípe": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, enter.travel, yeeew.com); maré (surf-forecast.com, enter.travel, yeeew.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Serrambi": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Beach break de Paulista, costa leste
  // Fonte: localização (lat -7.9508), padrão típico do litoral PE leste
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Janga": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Próxima a recifes — janela de maré mais estreita que beach break puro
  // Fonte: localização (lat -7.9908), influência dos recifes de Olinda
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Olinda": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── Fernando de Noronha ───────────────────────────────────────────────────

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, pranchanova.com, wannasurf.com); maré (pranchanova.com, golfinhorotador.org.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Cacimba do Padre": {
    idealSwellDirs: ["N", "NO"],
    minPeriod: 12,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    badTide: ["low"],
    offshoreDirs: ["SE", "S"],
    heights: { flat: 0.8, marola: 1.0, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com); maré (pranchanova.com, golfinhorotador.org.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia da Conceição": {
    idealSwellDirs: ["N", "NO"],
    minPeriod: 10,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    badTide: ["low"],
    offshoreDirs: ["S"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.4 },
  },

  // ─── Rio Grande do Norte ───────────────────────────────────────────────────

  // Costa norte, reef ativa com maré subindo/cheia
  // Fonte: ranchogostoso.com.br. Coordenada: OSM, praia tipo beach (corrigida em 30/11/2026; antes caía em Touros).
  // Revisado em 30/11/2026: no lugar certo a costa também abre para N/NE, então o perfil continua valendo.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Tourinhos": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 9,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
    offshoreDirs: ["S"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (web.kite-and-windsurfing-guide.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "São Miguel do Gostoso": {
    idealSwellDirs: ["N"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["low", "mid"],
    badTide: ["high"],
    offshoreDirs: ["S"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (guia.waves.com.br, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Ponta Negra": {
    idealSwellDirs: ["N", "NE", "E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["NO"],
    idealTide: ["low", "mid"],
    badTide: ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (guia.waves.com.br, surf-forecast.com); maré (pipanoticias.com.br, pipa.com.br, charlieonthemove.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia do Amor": {
    idealSwellDirs: ["SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["high"],
    badTide: ["low"],
    offshoreDirs: ["SO", "O"],
    heights: { flat: 0.55, marola: 0.75, bom: 1.8 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com, surf.visitbrasil.com, baiaformosa.com.br, surf-forecast.com); maré (surf.visitbrasil.com, baiaformosa.com.br, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Baía Formosa": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
    offshoreDirs: ["SO"],
    heights: { flat: 0.8, marola: 1.0, bom: 2.0 },
  },

  // ─── Ceará ─────────────────────────────────────────────────────────────────

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (strikemission.app, ayonecosystem.com, surfreports.co, tripbase.com); maré (surfreports.co, mondo.surf, tripbase.com); período (strikemission.app).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Jericoacoara": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["S"],
    heights: { flat: 0.6, marola: 0.8, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (tripbase.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Preá": {
    idealSwellDirs: ["NE"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide: ["low", "high"],
    offshoreDirs: ["S"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, sessionstravel.com, beachshow.com.br); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  // Coordenada: OSM, vila da Taíba (corrigida em 30/11/2026; antes caía perto de Paracuru).
  "Taíba": {
    idealSwellDirs: ["N", "NE"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide: ["high"],
    offshoreDirs: ["S", "SO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: maré (lkbsports.com, surf-magazin.de).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  // Coordenada: OSM, vila de Flecheiras (corrigida em 30/11/2026; antes caía em Mundaú, 30 km a oeste).
  "Flecheiras": {
    idealSwellDirs: ["NE", "N"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["high"],
    badTide: ["low"],
    offshoreDirs: ["S"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, guia.waves.com.br); maré (visitepraiadofuturo.com); período (guia.waves.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia do Futuro": {
    idealSwellDirs: ["NE", "E"],
    minPeriod: 8,
    badSwellDirs: ["S", "SO"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["S", "SO", "O"],
    heights: { flat: 0.8, marola: 1.0, bom: 2.5 },
  },

  // Costa SE do CE (perto da divisa com RN) — SE/E swell, beach break
  // Fonte: surfguru.com.br, localização (lat -4.5219)
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Canoa Quebrada": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
    offshoreDirs: ["SO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Icapuí, a leste de Canoa Quebrada — reef de pedra numa ponta voltada para leste, ondas rápidas e fortes,
  // para avançados; janela de maré estreita (atenção na maré baixa).
  // Fonte: ondesurfar.com ("Ponta Grossa – Litoral Leste": reef, E/SE, avançado; o site rotula como Beberibe,
  // mas cita a Redonda a 5,7 km, que fica em Icapuí, colada nesta Ponta Grossa), guias regionais.
  // Coordenada: OSM, praia tipo beach em Icapuí (corrigida em 30/11/2026; antes caía 25 km a sudeste, no RN).
  // Revisado em 30/11/2026: perfil mantido.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Ponta Grossa": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
    offshoreDirs: ["SE"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── Alagoas ───────────────────────────────────────────────────────────────

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, adrenalina10.com); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia do Francês": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 9,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low"],
    badTide: ["high"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Japaratinga": {
    idealSwellDirs: ["S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide: ["high"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── Bahia ─────────────────────────────────────────────────────────────────

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, essaeminhaonda.com); maré (bahiaterra.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Tiririca": {
    idealSwellDirs: ["NE", "E", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NO"],
    offshoreDirs: ["SO", "O"],
    heights: { flat: 0.5, marola: 0.7, bom: 2.4 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com); maré (surfbahia.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Engenhoca": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid"],
    badTide: ["low"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, surfbahia.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Itacarezinho": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surfbahia.com.br, bahiaterra.com, surf-forecast.com); maré (bahiaterra.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia do Forte": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.6, marola: 0.8, bom: 2.4 },
  },

  // Sul da Bahia, costa aberta S/SE — beach break sem proteção
  // Fonte: localização (lat -17.3428), mesmo padrão do litoral sul BA
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Prado - Corumbau": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── Paraíba ───────────────────────────────────────────────────────────────

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (guia.waves.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Intermares": {
    idealSwellDirs: ["NE", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide: ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Cabedelo, entre o Poço e Intermares, costa voltada para E. Mais conhecida por kite e windsurf do que por surf:
  // fontes se contradizem e nenhuma é guia de surf; perfil copiado das vizinhas (Intermares, Bessa). Não validado.
  // Coordenada: OSM, praia tipo beach.
  "Ponta de Campina": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf.visitbrasil.com); maré (surf.visitbrasil.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Bessa": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    badTide: ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Costa leste ao norte de JP — windswells e groundswells E/SE; "ondas extensas", etapas do Paraibano de Surf
  // Fonte: padrão do litoral PB leste; Jornal da Paraíba e Sandee (pico de competição).
  // Coordenada: OSM, praia tipo beach em Barra do Mamanguape (corrigida em 30/11/2026; antes caía em Lucena).
  // Revisado em 30/11/2026: no lugar certo a costa continua voltada para E, perfil mantido.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Praia de Campina": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["low", "mid"],
    badTide:   ["high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (jornaldaparaiba.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  // Coordenada: OSM, praia tipo beach (corrigida em 30/11/2026; antes caía 10 km para dentro do continente).
  "Barra de Camaratuba": {
    idealSwellDirs: ["NE"],
    minPeriod: 9,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide: ["low", "high"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── Piauí ─────────────────────────────────────────────────────────────────

  // Parnaíba/PI, costa voltada N/NO — fundo rochoso, janela de maré estreita
  // Fonte: surfmappers.com, deltarioparnaiba.com.br — NE swell, kitesurf + surf
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Pedra do Sal": {
    idealSwellDirs: ["NE", "N"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid"],
    badTide:   ["low", "high"],
    offshoreDirs: ["S"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── SP — Ubatuba ────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, surf-forecast.com, tripbase.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Itamambuca": {
    idealSwellDirs: ["S", "SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, surf-forecast.com, hoteisabeiramar.com.br, tripbase.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Vermelha do Norte": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["low", "mid"],
    badTide: ["high"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Félix": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 9,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, curiosidadesdeubatuba.com.br, surf-forecast.com, hoteisabeiramar.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Vermelha do Centro": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["low", "mid"],
    badTide: ["high"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, surf-forecast.com, curiosidadesdeubatuba.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Tenório": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, surf-forecast.com, hoteisabeiramar.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia Grande (Ubatuba)": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 7,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // ─── SP — Caraguatatuba / São Sebastião ──────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, hoteisabeiramar.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Massaguaçu": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["S", "SO"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, aburguetesurf.blogspot.com, surf-forecast.com, wannasurf.com); maré (pranchanova.com); período (pranchanova.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Maresias": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 10,
    badSwellDirs: ["NE", "E"],
    idealTide: ["low"],
    offshoreDirs: ["N", "NE", "E"],
    heights: { flat: 0.6, marola: 1.5, bom: 4.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, hoteisabeiramar.com.br); período (pranchanova.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Paúba": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 10,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NE", "E"],
    heights: { flat: 0.8, marola: 1.0, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Boiçucanga": {
    idealSwellDirs: ["S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.05 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, hoteisabeiramar.com.br, surf-forecast.com); período (pranchanova.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Camburi": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 10,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NE"],
    heights: { flat: 0.6, marola: 1.5, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, aburguetesurf.blogspot.com, surf-forecast.com); período (pranchanova.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Baleia": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "NE", "E"],
    heights: { flat: 0.6, marola: 1.2, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (pranchanova.com, wannasurf.com, surf-forecast.com, hoteisabeiramar.com.br); maré (pranchanova.com); período (pranchanova.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Juquehy": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 10,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "NE"],
    heights: { flat: 0.3, marola: 1.2, bom: 2.0 },
  },

  // ─── SP — Baixada Santista ───────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Tombo": {
    idealSwellDirs: ["S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "NO"],
    heights: { flat: 0.8, marola: 1.0, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com, windy.app).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Pitangueiras": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Guaiúba": {
    idealSwellDirs: ["S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NE", "E"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "José Menino": {
    idealSwellDirs: ["S"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NE"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.05 },
  },

  // São Vicente — Areia — dentro da Baía de Santos. Mesma baía do José Menino, mais exposta no canto da Ilha Porchat. Precisa de swell de S/SO.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Itararé": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["N"],
    heights: { flat: 0.8, marola: 1.0, bom: 2.5 },
  },

  // ─── RJ — Capital ────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, curtarj.com.br, adrenalina10.com, guiario.net, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Arpoador": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 9,
    badSwellDirs: ["NE"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "NE"],
    heights: { flat: 0.5, marola: 0.7, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, riosurfpage.com.br, guiario.net, adrenalina10.com); maré (wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "São Conrado": {
    idealSwellDirs: ["SE", "S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["N"],
    heights: { flat: 0.5, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (adrenalina10.com, guiario.net, worldsurfleague.com, surf-forecast.com, riosurfpage.com.br, curtarj.com.br, seaclubshop.com.br); período (worldsurfleague.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Barra da Tijuca (Pepê)": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "NE"],
    heights: { flat: 0.5, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, riosurfpage.com.br, adrenalina10.com, curtarj.com.br, wannasurf.com); maré (adrenalina10.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Macumba": {
    idealSwellDirs: ["SE", "S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["low", "mid"],
    offshoreDirs: ["N", "NE"],
    heights: { flat: 0.5, marola: 0.7, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, riosurfpage.com.br, adrenalina10.com, curtarj.com.br, seaclubshop.com.br, guiario.net); maré (seaclubshop.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Prainha": {
    idealSwellDirs: ["SE", "S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["low", "mid"],
    offshoreDirs: ["N", "O", "NO"],
    heights: { flat: 0.5, marola: 0.7, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, riosurfpage.com.br, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Grumari": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "O", "NO"],
    heights: { flat: 0.5, marola: 0.7, bom: 3.0 },
  },

  // ─── RJ — Niterói / Maricá ───────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com); maré (wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Itacoatiara": {
    idealSwellDirs: ["SE", "S", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid", "high"],
    badTide: ["low"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 4.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Piratininga": {
    idealSwellDirs: ["SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NE"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.1 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Itaipuaçu": {
    idealSwellDirs: ["SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NE"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.55 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Jaconé": {
    idealSwellDirs: ["SE", "SO"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["low", "mid"],
    offshoreDirs: ["N", "NE"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // ─── RJ — Região dos Lagos ───────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Itaúna": {
    idealSwellDirs: ["E", "S"],
    minPeriod: 9,
    badSwellDirs: ["NE"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 4.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Vila (Saquarema)": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE"],
    idealTide: ["mid"],
    offshoreDirs: ["N", "NE", "NO"],
    heights: { flat: 0.8, marola: 1.0, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia Grande (Arraial)": {
    idealSwellDirs: ["S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    idealTide: ["mid"],
    offshoreDirs: ["NE", "E"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (tripbase.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia do Forte (Cabo Frio)": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["SO", "O"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, surfmarket.org); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Peró": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["SO", "O"],
    idealTide: ["low"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com); maré (new-harper.pages.dev).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Geribá": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["N"],
    heights: { flat: 0.8, marola: 1.0, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Tucuns": {
    idealSwellDirs: ["E"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Brava (Búzios)": {
    idealSwellDirs: ["E"],
    minPeriod: 8,
    badSwellDirs: ["SO", "O"],
    offshoreDirs: ["SO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Macaé — Areia — beach break. Pico principal de Macaé, voltado para SE; recebe swell de S/SE/E.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Praia do Pecado": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["NE", "N"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── RJ — Costa Verde ────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com); maré (wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Cepilho": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 9,
    badSwellDirs: ["NE", "E"],
    idealTide: ["low", "mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.8, marola: 1.0, bom: 2.0 },
  },

  // ─── Espírito Santo ──────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wikipedia.org, surf-forecast.com, wannasurf.com); maré (wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Regência": {
    idealSwellDirs: ["S", "SO"],
    minPeriod: 8,
    idealTide: ["low", "mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.7 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, windy.app).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Jacaraípe": {
    idealSwellDirs: ["E"],
    minPeriod: 8,
    badSwellDirs: ["S", "SO"],
    idealTide: ["mid"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Setiba": {
    idealSwellDirs: ["S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.75, marola: 0.95, bom: 2.5 },
  },

  // ─── Paraná ──────────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Matinhos": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Guaratuba": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Ilha do Mel": {
    idealSwellDirs: ["SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 3.0 },
  },

  // ─── Santa Catarina ──────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia Brava": {
    idealSwellDirs: ["N", "NE", "E"],
    minPeriod: 8,
    offshoreDirs: ["SO", "O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Navegantes — Areia — beach break exposto, esquerdas e direitas; melhor com swell de SE e vento O/NO.
  // Fonte: surf-forecast.com, ondesurfar.com, pranchanova.com (ficha no BEACHES.md). Coordenada: OSM, praia tipo beach.
  "Gravatá": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Mariscal": {
    idealSwellDirs: ["SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, tripbase.com, florianopolisguide.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Joaquina": {
    idealSwellDirs: ["SE", "S", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["N", "O", "NO"],
    heights: { flat: 0.5, marola: 1.0, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, florianopolisguide.com, wannasurf.com, tripbase.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia Mole": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.5, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com, florianopolisguide.com, tripbase.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Campeche": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.5, marola: 0.7, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com, florianopolisguide.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Santinho": {
    idealSwellDirs: ["E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["O", "SO"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 1.2, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, florianopolisguide.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Moçambique": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["N", "O", "NO"],
    heights: { flat: 0.5, marola: 0.7, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com, florianopolisguide.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Barra da Lagoa": {
    idealSwellDirs: ["NE", "E", "SE"],
    minPeriod: 7,
    badSwellDirs: ["N"],
    offshoreDirs: ["S", "SO", "O"],
    heights: { flat: 0.3, marola: 0.7, bom: 1.8 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Silveira": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.8, marola: 1.0, bom: 4.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Ferrugem": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["N", "O", "NO"],
    heights: { flat: 0.3, marola: 1.2, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia do Rosa": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Vila (Imbituba)": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 9,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["NE"],
    heights: { flat: 0.3, marola: 1.0, bom: 4.0 },
  },

  // ─── Rio Grande do Sul ───────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia da Cal": {
    idealSwellDirs: ["E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.8, marola: 1.0, bom: 2.5 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Guarita": {
    idealSwellDirs: ["NE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.8, marola: 1.0, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Tramandaí": {
    idealSwellDirs: ["NE", "E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "O"],
    offshoreDirs: ["SO", "O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com, surf-forecast.com); swell ruim (periodicos.furg.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Cassino": {
    idealSwellDirs: ["SE", "S", "SO"],
    minPeriod: 8,
    badSwellDirs: ["NE", "E"],
    offshoreDirs: ["N", "O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── Sergipe / Maranhão ──────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Aracaju — Areia — praia urbana. Orla de Aracaju, voltada para leste/sudeste.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Atalaia": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Calhau": {
    idealSwellDirs: ["N"],
    minPeriod: 8,
    badSwellDirs: ["S", "SE"],
    idealTide: ["high"],
    badTide: ["low"],
    offshoreDirs: ["S"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── BA — Salvador ───────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, bahiaterra.com, previsaodeondas.com.br); maré (previsaodeondas.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Farol da Barra": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 9,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid"],
    badTide: ["low"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.4 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surfbahia.com.br, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Ondina": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Salvador — Areia — enseada entre pedras. Rio Vermelho, pequena enseada voltada para S/SE. Onda forte e tubular com swell de sul.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Buracão": {
    idealSwellDirs: ["S", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NE"],
    idealTide: ["mid"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surfbahia.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Jardim de Alah": {
    idealSwellDirs: ["SE", "E", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Salvador — Areia — beach break. Piatã, voltada para SE.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Placaford": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surfbahia.com.br, wannasurf.com, surf-forecast.com, previsaodeondas.com.br); maré (surf-forecast.com, previsaodeondas.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Stella Maris": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.5 },
  },

  // Salvador — Areia — beach break. Vizinha de Stella Maris, voltada para leste/sudeste, consistente.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Flamengo": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surfbahia.com.br, surf-forecast.com); maré (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Itapuã": {
    idealSwellDirs: ["SE", "S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["high"],
    badTide: ["low"],
    offshoreDirs: ["N"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── BA — Litoral Norte ──────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (bahiaterra.com, surf-forecast.com); maré (bahiaterra.com, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Ipitanga": {
    idealSwellDirs: ["E", "SE", "S"],
    minPeriod: 7,
    badSwellDirs: ["N", "NO"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.6, marola: 0.8, bom: 2.4 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surfbahia.com.br); maré (surfbahia.com.br, bahiaterra.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Arembepe": {
    idealSwellDirs: ["E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.6, marola: 0.8, bom: 2.4 },
  },

  // Camaçari — Reef — arrecifes paralelos à praia. Voltada para leste, ondas quebram nos arrecifes. Maré seca deixa sem condição.
  // Pesquisa de 07/12/2026 não achou fonte: perfil mantido. Ficha: docs/fichas-praias.md
  "Guarajuba": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
    offshoreDirs: ["NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surfbahia.com.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Itacimirim": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid", "high"],
    badTide:   ["low"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.8, marola: 1.0, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Imbassaí": {
    idealSwellDirs: ["S"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── BA — Itacaré ────────────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Resende": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["O"],
    heights: { flat: 0.6, marola: 0.8, bom: 2.4 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (itacare.surf, surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Prainha de Itacaré": {
    idealSwellDirs: ["NE", "E", "SE"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["O", "NO"],
    heights: { flat: 0.6, marola: 0.8, bom: 2.4 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Havaizinho": {
    idealSwellDirs: ["SE", "E"],
    minPeriod: 8,
    badSwellDirs: ["N", "NO"],
    idealTide: ["mid"],
    offshoreDirs: ["O"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // ─── Nordeste — outros ───────────────────────────────────────────────────────
  // Não validado — perfil por orientação da praia + guias públicos de surf, sem monitoramento local.

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (beachshow.com.br, golfinhorotador.org.br); maré (pranchanova.com, golfinhorotador.org.br).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Boldró": {
    idealSwellDirs: ["N", "NO"],
    minPeriod: 10,
    badSwellDirs: ["S", "SE"],
    idealTide: ["low"],
    offshoreDirs: ["SE", "S"],
    heights: { flat: 0.8, marola: 1.2, bom: 2.4 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (beachshow.com.br); maré (beachshow.com.br, surf-magazin.de).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Paracuru": {
    idealSwellDirs: ["NE", "E"],
    minPeriod: 7,
    badSwellDirs: ["S", "SE"],
    idealTide: ["mid", "high"],
    badTide: ["low"],
    offshoreDirs: ["E", "SE"],
    heights: { flat: 0.75, marola: 0.95, bom: 2.5 },
  },

  // ─── Portugal ──────────────────────────────────────────────────────────────
  // Não validado (baseado em surf guides públicos, sem monitoramento local).

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, surfertoday.com, wannasurf.com, mondo.surf); maré (surfertoday.com, wannasurf.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Ribeira d'Ilhas": {
    idealSwellDirs: ["NO", "O"],
    minPeriod: 10,
    idealTide: ["mid"],
    offshoreDirs: ["E", "SE"],
    heights: { flat: 0.6, marola: 0.8, bom: 3.7 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, centerofportugal.com, mondo.surf, thesurfatlas.com, surfline.com); swell ruim (surfline.com); maré (surfertoday.com, mondo.surf, surfline.com); período (thesurfatlas.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Supertubos": {
    idealSwellDirs: ["SO", "O"],
    minPeriod: 10,
    badSwellDirs: ["N"],
    idealTide: ["mid", "high"],
    offshoreDirs: ["NE", "E"],
    heights: { flat: 0.8, marola: 1.5, bom: 3.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (blog.geogarage.com, surfline.com); swell ruim (blog.geogarage.com); maré (blog.geogarage.com); período (surfertoday.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Nazaré": {
    idealSwellDirs: ["O", "NO"],
    minPeriod: 13,
    badSwellDirs: ["N", "S"],
    idealTide: ["mid"],
    offshoreDirs: ["E"],
    heights: { flat: 0.8, marola: 1.0, bom: 4.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, mondo.surf, thesurfatlas.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia Grande": {
    idealSwellDirs: ["NO", "O"],
    minPeriod: 8,
    idealTide: ["mid"],
    offshoreDirs: ["E", "SE"],
    heights: { flat: 0.6, marola: 0.8, bom: 4.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, thesurfatlas.com, mondo.surf, wannasurf.com); maré (thesurfatlas.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia das Maçãs": {
    idealSwellDirs: ["O", "NO"],
    minPeriod: 8,
    idealTide: ["low"],
    offshoreDirs: ["E", "SE"],
    heights: { flat: 0.3, marola: 0.7, bom: 2.0 },
  },

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, wannasurf.com, mondo.surf).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Praia do Magoito": {
    idealSwellDirs: ["S", "SO", "O"],
    minPeriod: 8,
    idealTide: ["mid"],
    offshoreDirs: ["NE", "E", "SE"],
    heights: { flat: 0.8, marola: 1.0, bom: 3.0 },
  },

  // ─── Holanda ───────────────────────────────────────────────────────────────
  // Não validado (baseado em surf guides públicos, sem monitoramento local).

  // Pesquisa de 07/12/2026, não validada em campo. Com fonte: swell (surf-forecast.com, thesurfatlas.com); maré (surf-forecast.com); período (thesurfatlas.com).
  // O que não está listado foi mantido sem fonte. Ficha: docs/fichas-praias.md
  "Scheveningen": {
    idealSwellDirs: ["SO", "NO"],
    minPeriod: 7,
    idealTide: ["high"],
    offshoreDirs: ["SE"],
    heights: { flat: 0.3, marola: 1.5, bom: 2.0 },
  },

};

module.exports = { BEACH_PROFILES };
