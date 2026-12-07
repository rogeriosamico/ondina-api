const BEACHES = {
  "Paiva":             { lat: -8.2650,  lng: -34.9420, state: "pe", harbor: "pe03", timezone: "America/Recife" },
  "Itapuama":          { lat: -8.2972,  lng: -34.9528, state: "pe", harbor: "pe03", timezone: "America/Recife" },
  "Porto de Galinhas": { lat: -8.5075,  lng: -35.0028, state: "pe", harbor: "pe03", timezone: "America/Recife" },
  "Maracaípe":         { lat: -8.5328,  lng: -35.0072, state: "pe", harbor: "pe03", timezone: "America/Recife" },
  "Madeiro":           { lat: -6.2283,  lng: -35.0508, state: "rn", harbor: "rn04", timezone: "America/Recife" },
  "Baía Formosa":      { lat: -6.3728,  lng: -35.0089, state: "rn", harbor: "rn04", timezone: "America/Recife" },
  "Cacimba do Padre":  { lat: -3.8498,  lng: -32.4390, state: "pe", harbor: "pe01", timezone: "America/Recife" },
  "Jericoacoara":      { lat: -2.7975,  lng: -40.5128, state: "ce", harbor: "ce01", timezone: "America/Recife" },
  "Tourinhos":         { lat: -5.1033,  lng: -35.6986, state: "rn", harbor: "rn04", timezone: "America/Recife" },
  "Janga":             { lat: -7.9508,  lng: -34.8267, state: "pe", harbor: "pe02", timezone: "America/Recife" },
  "Olinda":            { lat: -7.9908,  lng: -34.8416, state: "pe", harbor: "pe02", timezone: "America/Recife" },
  "Ponta Negra":            { lat: -5.8906,  lng: -35.1778, state: "rn", harbor: "rn04", timezone: "America/Recife" },
  "Praia do Francês":       { lat: -9.7706,  lng: -35.8400, state: "al", harbor: "al01", timezone: "America/Recife" },
  "Japaratinga":            { lat: -9.0839,  lng: -35.2489, state: "al", harbor: "al01", timezone: "America/Recife" },
  "Preá":                   { lat: -2.8133,  lng: -40.3789, state: "ce", harbor: "ce01", timezone: "America/Recife" },
  "Taíba":                  { lat: -3.5050,  lng: -38.9050, state: "ce", harbor: "ce01", timezone: "America/Recife" },
  "Flecheiras":             { lat: -3.2200,  lng: -39.2700, state: "ce", harbor: "ce01", timezone: "America/Recife" },
  "Canoa Quebrada":         { lat: -4.5219,  lng: -37.7037, state: "ce", harbor: "ce02", timezone: "America/Recife" },
  "Praia do Futuro":        { lat: -3.7411,  lng: -38.4525, state: "ce", harbor: "ce02", timezone: "America/Recife" },
  "Ponta Grossa":           { lat: -4.6334,  lng: -37.5126, state: "ce", harbor: "ce02", timezone: "America/Recife" },
  "Tiririca":               { lat: -14.2783, lng: -38.9978, state: "ba", harbor: "ba04", timezone: "America/Recife" },
  "Engenhoca":              { lat: -14.3529, lng: -39.0022, state: "ba", harbor: "ba04", timezone: "America/Recife" },
  "Itacarezinho":           { lat: -14.3816, lng: -39.0101, state: "ba", harbor: "ba04", timezone: "America/Recife" },
  "Praia do Forte":         { lat: -12.5786, lng: -38.0041, state: "ba", harbor: "ba01", timezone: "America/Recife" },
  "Prado - Corumbau":       { lat: -17.3428, lng: -39.2178, state: "ba", harbor: "ba04", timezone: "America/Recife" },
  "Serrambi":               { lat: -8.5906,  lng: -35.0436, state: "pe", harbor: "pe03", timezone: "America/Recife" },
  "Praia da Conceição":     { lat: -3.8553,  lng: -32.4103, state: "pe", harbor: "pe01", timezone: "America/Recife" },
  "Praia do Amor":          { lat: -6.2318,  lng: -35.0418, state: "rn", harbor: "rn04", timezone: "America/Recife" },
  "São Miguel do Gostoso":  { lat: -5.1236,  lng: -35.6411, state: "rn", harbor: "rn04", timezone: "America/Recife" },
  "Intermares":             { lat: -7.0466,  lng: -34.8413, state: "pb", harbor: "pb01", timezone: "America/Recife" },
  "Bessa":                  { lat: -7.0808,  lng: -34.8189, state: "pb", harbor: "pb01", timezone: "America/Recife" },
  "Praia de Campina":       { lat: -6.8098,  lng: -34.9140, state: "pb", harbor: "pb01", timezone: "America/Recife" },
  "Ponta de Campina":       { lat: -7.0317,  lng: -34.8303, state: "pb", harbor: "pb01", timezone: "America/Recife" },
  "Barra de Camaratuba":    { lat: -6.5938,  lng: -34.9662, state: "pb", harbor: "pb01", timezone: "America/Recife" },
  "Pedra do Sal":           { lat: -2.8059,  lng: -41.7282, state: "pi", harbor: "pi01", timezone: "America/Recife" },

  // ─── SP — Ubatuba ────────────────────────────────────────────────────────────
  "Itamambuca":                 { lat: -23.4011,  lng: -45.0013,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Vermelha do Norte":          { lat: -23.4177,  lng: -45.0372,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Félix":                      { lat: -23.3893,  lng: -44.9716,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Vermelha do Centro":         { lat: -23.4639,  lng: -45.0496,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Tenório":                    { lat: -23.4653,  lng: -45.0580,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Praia Grande (Ubatuba)":     { lat: -23.4727,  lng: -45.0669,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },

  // ─── SP — Caraguatatuba / São Sebastião ──────────────────────────────────────
  "Massaguaçu":                 { lat: -23.5904,  lng: -45.3349,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Maresias":                   { lat: -23.7931,  lng: -45.5572,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Paúba":                      { lat: -23.8028,  lng: -45.5524,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Boiçucanga":                 { lat: -23.7863,  lng: -45.6261,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Camburi":                    { lat: -23.7760,  lng: -45.6500,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Baleia":                     { lat: -23.7769,  lng: -45.6662,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },
  "Juquehy":                    { lat: -23.7690,  lng: -45.7230,  state: "sp", harbor: "sp01", timezone: "America/Sao_Paulo" },

  // ─── SP — Baixada Santista ───────────────────────────────────────────────────
  "Tombo":                      { lat: -24.0144,  lng: -46.2733,  state: "sp", harbor: "sp02", timezone: "America/Sao_Paulo" },
  "Pitangueiras":               { lat: -23.9993,  lng: -46.2594,  state: "sp", harbor: "sp02", timezone: "America/Sao_Paulo" },
  "Guaiúba":                    { lat: -24.0176,  lng: -46.2924,  state: "sp", harbor: "sp02", timezone: "America/Sao_Paulo" },
  "José Menino":                { lat: -23.9696,  lng: -46.3446,  state: "sp", harbor: "sp02", timezone: "America/Sao_Paulo" },
  "Itararé":                    { lat: -23.9750,  lng: -46.3701,  state: "sp", harbor: "sp02", timezone: "America/Sao_Paulo" },

  // ─── RJ — Capital ────────────────────────────────────────────────────────────
  "Arpoador":                   { lat: -22.9890,  lng: -43.1921,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "São Conrado":                { lat: -23.0006,  lng: -43.2688,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "Barra da Tijuca (Pepê)":     { lat: -23.0150,  lng: -43.3010,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "Macumba":                    { lat: -23.0339,  lng: -43.4874,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "Prainha":                    { lat: -23.0413,  lng: -43.5059,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "Grumari":                    { lat: -23.0489,  lng: -43.5307,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },

  // ─── RJ — Niterói / Maricá ───────────────────────────────────────────────────
  "Itacoatiara":                { lat: -22.9749,  lng: -43.0320,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "Piratininga":                { lat: -22.9553,  lng: -43.0809,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "Itaipuaçu":                  { lat: -22.9700,  lng: -42.9900,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },
  "Jaconé":                     { lat: -22.9397,  lng: -42.6561,  state: "rj", harbor: "rj03", timezone: "America/Sao_Paulo" },

  // ─── RJ — Região dos Lagos ───────────────────────────────────────────────────
  "Itaúna":                     { lat: -22.9360,  lng: -42.4825,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Vila (Saquarema)":           { lat: -22.9345,  lng: -42.4988,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Praia Grande (Arraial)":     { lat: -22.9707,  lng: -42.0333,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Praia do Forte (Cabo Frio)": { lat: -22.8866,  lng: -42.0182,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Peró":                       { lat: -22.8450,  lng: -41.9839,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Geribá":                     { lat: -22.7804,  lng: -41.9136,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Tucuns":                     { lat: -22.7956,  lng: -41.9281,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Brava (Búzios)":             { lat: -22.7548,  lng: -41.8722,  state: "rj", harbor: "rj05", timezone: "America/Sao_Paulo" },
  "Praia do Pecado":            { lat: -22.4114,  lng: -41.8084,  state: "rj", harbor: "rj02", timezone: "America/Sao_Paulo" },

  // ─── RJ — Costa Verde ────────────────────────────────────────────────────────
  "Cepilho":                    { lat: -23.3445,  lng: -44.7146,  state: "rj", harbor: "rj07", timezone: "America/Sao_Paulo" },

  // ─── Espírito Santo ──────────────────────────────────────────────────────────
  "Regência":                   { lat: -19.6500,  lng: -39.8130,  state: "es", harbor: "es01", timezone: "America/Sao_Paulo" },
  "Jacaraípe":                  { lat: -20.1351,  lng: -40.1817,  state: "es", harbor: "es02", timezone: "America/Sao_Paulo" },
  "Setiba":                     { lat: -20.6390,  lng: -40.4270,  state: "es", harbor: "es05", timezone: "America/Sao_Paulo" },

  // ─── Paraná ──────────────────────────────────────────────────────────────────
  "Matinhos":                   { lat: -25.8200,  lng: -48.5320,  state: "pr", harbor: "pr03", timezone: "America/Sao_Paulo" },
  "Guaratuba":                  { lat: -25.8551,  lng: -48.5617,  state: "pr", harbor: "pr03", timezone: "America/Sao_Paulo" },
  "Ilha do Mel":                { lat: -25.5600,  lng: -48.3050,  state: "pr", harbor: "pr03", timezone: "America/Sao_Paulo" },

  // ─── Santa Catarina ──────────────────────────────────────────────────────────
  "Praia Brava":                { lat: -26.9450,  lng: -48.6320,  state: "sc", harbor: "sc02", timezone: "America/Sao_Paulo" },
  "Gravatá":                    { lat: -26.8419,  lng: -48.6312,  state: "sc", harbor: "sc02", timezone: "America/Sao_Paulo" },
  "Mariscal":                   { lat: -27.1774,  lng: -48.4998,  state: "sc", harbor: "sc02", timezone: "America/Sao_Paulo" },
  "Joaquina":                   { lat: -27.6343,  lng: -48.4544,  state: "sc", harbor: "sc03", timezone: "America/Sao_Paulo" },
  "Praia Mole":                 { lat: -27.6034,  lng: -48.4370,  state: "sc", harbor: "sc03", timezone: "America/Sao_Paulo" },
  "Campeche":                   { lat: -27.6859,  lng: -48.4805,  state: "sc", harbor: "sc03", timezone: "America/Sao_Paulo" },
  "Santinho":                   { lat: -27.4584,  lng: -48.3750,  state: "sc", harbor: "sc03", timezone: "America/Sao_Paulo" },
  "Moçambique":                 { lat: -27.5241,  lng: -48.4172,  state: "sc", harbor: "sc03", timezone: "America/Sao_Paulo" },
  "Barra da Lagoa":             { lat: -27.5713,  lng: -48.4270,  state: "sc", harbor: "sc03", timezone: "America/Sao_Paulo" },
  "Silveira":                   { lat: -28.0397,  lng: -48.6089,  state: "sc", harbor: "sc04", timezone: "America/Sao_Paulo" },
  "Ferrugem":                   { lat: -28.0747,  lng: -48.6236,  state: "sc", harbor: "sc04", timezone: "America/Sao_Paulo" },
  "Praia do Rosa":              { lat: -28.1288,  lng: -48.6456,  state: "sc", harbor: "sc04", timezone: "America/Sao_Paulo" },
  "Vila (Imbituba)":            { lat: -28.2250,  lng: -48.6560,  state: "sc", harbor: "sc04", timezone: "America/Sao_Paulo" },

  // ─── Rio Grande do Sul ───────────────────────────────────────────────────────
  "Praia da Cal":               { lat: -29.3390,  lng: -49.7230,  state: "rs", timezone: "America/Sao_Paulo" },
  "Guarita":                    { lat: -29.3579,  lng: -49.7336,  state: "rs", timezone: "America/Sao_Paulo" },
  "Tramandaí":                  { lat: -29.9909,  lng: -50.1258,  state: "rs", timezone: "America/Sao_Paulo" },
  "Cassino":                    { lat: -32.1900,  lng: -52.1580,  state: "rs", timezone: "America/Sao_Paulo" },

  // ─── Sergipe / Maranhão ──────────────────────────────────────────────────────
  "Atalaia":                    { lat: -10.9900,  lng: -37.0450,  state: "se", harbor: "se02", timezone: "America/Recife" },
  "Calhau":                     { lat: -2.4830,  lng: -44.2540,  state: "ma", harbor: "ma01", timezone: "America/Recife" },

  // ─── BA — Salvador ───────────────────────────────────────────────────────────
  "Farol da Barra":             { lat: -13.0104,  lng: -38.5326,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Ondina":                     { lat: -13.0112,  lng: -38.5115,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Buracão":                    { lat: -13.0150,  lng: -38.4833,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Jardim de Alah":             { lat: -12.9960,  lng: -38.4560,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Placaford":                  { lat: -12.9535,  lng: -38.3773,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Stella Maris":               { lat: -12.9403,  lng: -38.3306,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Flamengo":                   { lat: -12.9288,  lng: -38.3180,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Itapuã":                     { lat: -12.9535,  lng: -38.3612,  state: "ba", harbor: "ba03", timezone: "America/Recife" },

  // ─── BA — Litoral Norte ──────────────────────────────────────────────────────
  "Ipitanga":                   { lat: -12.9080,  lng: -38.3010,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Arembepe":                   { lat: -12.7600,  lng: -38.1700,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Guarajuba":                  { lat: -12.6590,  lng: -38.0765,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Itacimirim":                 { lat: -12.6230,  lng: -38.0420,  state: "ba", harbor: "ba03", timezone: "America/Recife" },
  "Imbassaí":                   { lat: -12.4890,  lng: -37.9530,  state: "ba", harbor: "ba03", timezone: "America/Recife" },

  // ─── BA — Itacaré ────────────────────────────────────────────────────────────
  "Resende":                    { lat: -14.2839,  lng: -38.9851,  state: "ba", harbor: "ba04", timezone: "America/Recife" },
  "Prainha de Itacaré":         { lat: -14.3080,  lng: -38.9891,  state: "ba", harbor: "ba04", timezone: "America/Recife" },
  "Havaizinho":                 { lat: -14.3603,  lng: -39.0045,  state: "ba", harbor: "ba04", timezone: "America/Recife" },

  // ─── Nordeste — outros ───────────────────────────────────────────────────────
  "Boldró":                     { lat: -3.8451,  lng: -32.4281,  state: "pe", harbor: "pe01", timezone: "America/Recife" },
  "Paracuru":                   { lat: -3.4004,  lng: -39.0132,  state: "ce", harbor: "ce01", timezone: "America/Recife" },

  // ─── Portugal (teste de viagem — sem harbor, maré via Open-Meteo) ──────────
  "Ribeira d'Ilhas":   { lat: 38.9714, lng: -9.4193, state: "Lisboa", timezone: "Europe/Lisbon" },
  "Supertubos":        { lat: 39.3402, lng: -9.3607, state: "Leiria", timezone: "Europe/Lisbon" },
  "Nazaré":            { lat: 39.6033, lng: -9.0802, state: "Leiria", timezone: "Europe/Lisbon" },
  "Praia Grande":      { lat: 38.8130, lng: -9.4720, state: "Lisboa", timezone: "Europe/Lisbon" },
  "Praia das Maçãs":   { lat: 38.8249, lng: -9.4701, state: "Lisboa", timezone: "Europe/Lisbon" },
  "Praia do Magoito":  { lat: 38.8604, lng: -9.4504, state: "Lisboa", timezone: "Europe/Lisbon" },

  // ─── Holanda (teste de viagem — sem harbor, maré via Open-Meteo) ───────────
  "Scheveningen":      { lat: 52.1092, lng: 4.2727, state: "Zuid-Holland", timezone: "Europe/Amsterdam" },
};

function getBeach(name) {
  return BEACHES[name];
}

module.exports = { BEACHES, getBeach };
