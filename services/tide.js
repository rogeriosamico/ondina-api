const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");
const { getBeach } = require("../data/beaches");
const { cache, isCacheValid, get6hTTL } = require("../lib/cache");

// Versões da tábua oficial (mesmo schema, mesma consulta). A env TIDE_ENGINE escolhe qual vale;
// voltar de versão = trocar a env na Vercel e fazer redeploy. Ver BEACHES.md, "Maré: como se mantém".
//   v1: taubinha.sqlite — transcrição dos PDFs feita pelo dev do tabuamare.api.br (scripts/tides/sync.js)
//   v2: tabua-marinha.sqlite — os PDFs da Marinha lidos pela gente (scripts/tides/marinha/importar.py)
// Nas duas, sem tábua para a data, a maré vem do Open-Meteo.
const TIDE_FILES = { v1: "taubinha.sqlite", v2: "tabua-marinha.sqlite" };
const DEFAULT_ENGINE = TIDE_FILES[process.env.TIDE_ENGINE] ? process.env.TIDE_ENGINE : "v2";

// Guarda a promessa, não o banco: o /forecast-all chama getDB() para ~110 praias ao mesmo
// tempo, e guardando só o resultado cada uma lia e parseava o SQLite (vários MB) de novo.
const dbPromises = {};

function getDB(engine = DEFAULT_ENGINE) {
  dbPromises[engine] ??= (async () => {
    const SQL = await initSqlJs();
    const buf = fs.readFileSync(path.join(__dirname, "..", TIDE_FILES[engine]));
    return new SQL.Database(buf);
  })().catch(err => {
    delete dbPromises[engine]; // deixa a próxima chamada tentar de novo
    throw err;
  });
  return dbPromises[engine];
}

// Porto de cada `harbor` usado em data/beaches.js, identificado pelo NOME (estável),
// não pelo `id_harbor_state` do SQLite. O código da Marinha muda de porto entre anos —
// ex.: sc03 = Itajaí em 2025 e Florianópolis em 2026; se02 e ma02–ma04 também trocam.
// As chaves seguem o significado de 2026 e não mudam mais quando o SQLite for atualizado
// com um ano novo — só conferir se os nomes abaixo continuam batendo (ver BEACHES.md).
const HARBORS = {
  pe01: { state: "pe", name: "ARQUIPÉLAGO DE FERNANDO DE NORONHA%" },
  pe02: { state: "pe", name: "PORTO DO RECIFE%" },
  pe03: { state: "pe", name: "PORTO DE SUAPE%" },
  rn04: { state: "rn", name: "PORTO DE NATAL%" },
  pb01: { state: "pb", name: "PORTO DE CABEDELO%" },
  ce01: { state: "ce", name: "TERMINAL PORTUÁRIO DO PECÉM%" },
  ce02: { state: "ce", name: "PORTO DE MUCURIPE%" },
  pi01: { state: "pi", name: "PORTO DE LUÍS CORREIA%" },
  ma01: { state: "ma", name: "SÃO LUÍS%" },
  al01: { state: "al", name: "PORTO DE MACEIÓ%" },
  se02: { state: "se", name: "CAPITANIA DOS PORTOS DE SERGIPE%" },
  ba01: { state: "ba", name: "PORTO DE MADRE DE DEUS%" },
  ba03: { state: "ba", name: "PORTO DE SALVADOR%" },
  ba04: { state: "ba", name: "PORTO DE ILHÉUS%" },
  es01: { state: "es", name: "TERMINAL DE BARRA DO RIACHO%" },
  es02: { state: "es", name: "PORTO DE TUBARÃO%" },
  es05: { state: "es", name: "TERMINAL DA PONTA DO UBU%" },
  rj02: { state: "rj", name: "TERMINAL MARÍTIMO DE IMBETIBA%" },
  rj03: { state: "rj", name: "PORTO DO RIO DE JANEIRO%" },
  rj05: { state: "rj", name: "PORTO DO FORNO%" },
  rj07: { state: "rj", name: "PORTO DE ANGRA DOS REIS%" },
  sp01: { state: "sp", name: "PORTO DE SÃO SEBASTIÃO%" },
  sp02: { state: "sp", name: "PORTO DE SANTOS%" },
  pr03: { state: "pr", name: "BARRA DE PARANAGUÁ CANAL SUESTE%" },
  pr04: { state: "pr", name: "BARRA DE PARANAGUÁ CANAL DA GALHETA%" },
  sc02: { state: "sc", name: "PORTO DE ITAJAÍ%" },
  sc03: { state: "sc", name: "PORTO DE FLORIANÓPOLIS%" },
  sc04: { state: "sc", name: "PORTO DE IMBITUBA%" },
  rs01: { state: "rs", name: "PORTO DO RIO GRANDE%" },
};

async function getTideFromSQLite(harbor, date, engine = DEFAULT_ENGINE) {
  const harborDef = HARBORS[harbor];
  if (!harborDef) return null;

  const database = await getDB(engine);
  const dateObj = new Date(date + "T12:00:00");
  const year  = dateObj.getFullYear();
  const month = dateObj.getMonth() + 1;
  const day   = dateObj.getDate();

  // Subquery pega UMA linha de data_mare por porto/ano (o SQLite tem portos duplicados
  // em alguns anos, ex.: São Francisco do Sul aparece 2x em 2025).
  const stmt = database.prepare(`
    SELECT h.hour, h.level
    FROM hour_data h
    JOIN day_data d   ON h.day_data_id   = d.id
    JOIN month_data m ON d.month_data_id = m.id
    WHERE m.data_mare_id = (
      SELECT id FROM data_mare
      WHERE state = :state AND harbor_name LIKE :name AND year = :year
      ORDER BY id LIMIT 1
    ) AND m.month = :month AND d.day = :day
    ORDER BY h.hour
  `);

  stmt.bind({ ':state': harborDef.state, ':name': harborDef.name, ':year': year, ':month': month, ':day': day });
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();

  if (!rows.length) return null;

  // Maré mista (Sul/Sudeste — Paranaguá, Itajaí, Florianópolis, Imbituba, às vezes São
  // Sebastião/Rio/Angra): a tábua lista extremos secundários a ~1h um do outro, até 8 por
  // dia, o que sobrepõe os labels do TideChart. Mesmo filtro do Open-Meteo (enforceMinGap):
  // mantém o extremo mais marcado. As tábuas do Nordeste nunca têm extremos a menos de
  // ~5.5h, então não são afetadas.
  const points = rows.map(r => {
    const [h, m] = r.hour.split(":").map(Number);
    return { hourFloat: h + m / 60, hour: r.hour.substring(0, 5), level: parseFloat(r.level.toFixed(2)) };
  });
  return enforceMinGap(points, points.map(p => p.level))
    .map(p => ({ hour: p.hour, level: p.level }));
}

// Média móvel de 3 pontos (bordas replicam o valor da ponta) — usada só para achar
// ONDE estão os extremos reais, sem achatar o valor/hora reportado (ver findTideExtrema).
function smooth3(levels) {
  return levels.map((cur, i) => {
    const prev = levels[i - 1] ?? cur;
    const next = levels[i + 1] ?? cur;
    return (prev + cur + next) / 3;
  });
}

// Garante espaçamento mínimo entre extremos consecutivos — em costas com maré mais
// "irregular" (ex.: patamar/oscilação perto da baixa-mar na costa holandesa, fenômeno
// real chamado de "agger"), mesmo a série suavizada (smooth3) ainda pode ter dois ou
// três extremos genuínos a menos de 1h um do outro, o que sobrepõe os labels do
// TideChart. Quando dois pontos ficam mais perto que minGapHours, descarta o mais
// próximo da média do dia e mantém o mais extremo (mais provável de ser a preamar/
// baixa-mar real, não só uma oscilação local) — repete até todos os pontos restantes
// ficarem espaçados o suficiente pra caber os labels de hora sem sobrepor.
function enforceMinGap(points, levels, minGapHours = 3) {
  if (points.length < 2) return points;
  const valid = levels.filter(v => v != null);
  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;

  const kept = points.slice();
  for (let i = 1; i < kept.length; ) {
    if (kept[i].hourFloat - kept[i - 1].hourFloat < minGapHours) {
      const devPrev = Math.abs(kept[i - 1].level - mean);
      const devCur  = Math.abs(kept[i].level - mean);
      kept.splice(devPrev >= devCur ? i : i - 1, 1);
      if (i > 1) i--; // re-check the new pair formed after removal
    } else {
      i++;
    }
  }
  return kept;
}

// Extrai só os picos/vales (preamar/baixa-mar) de uma série horária — mesmo formato
// das tábuas oficiais BR (poucos pontos por dia, não uma leitura por hora).
// Refina a hora de cada extremo por interpolação parabólica nos 3 pontos ao redor,
// pra imitar a precisão de minuto das tábuas ("02:47") em vez de horas cheias.
//
// A DETECÇÃO roda sobre a série suavizada (smooth3), não sobre os dados brutos: o
// Open-Meteo é maré MODELADA, e em alguns pontos do globo (ex.: Mar do Norte) a série
// horária tem pequenas ondulações de ruído do modelo — variações de poucos cm entre
// horas vizinhas que passam no teste de "vizinho é maior/menor" mas não são preamar/
// baixa-mar de verdade. Sem suavizar, isso gera extremos espúrios coladinhos (ex.: dois
// pontos a 40min de distância), o que quebra o TideChart (labels de hora se sobrepõem —
// ver BEACHES.md, seção "Como cadastrar uma nova praia com perfil"). A REFINAÇÃO
// (offset/nível parabólico) continua usando os valores brutos ao redor do índice
// encontrado, pra não perder precisão no número exibido. Por fim, enforceMinGap cobre
// os casos em que a suavização sozinha não é suficiente (ver comentário acima).
function findTideExtrema(levels) {
  const smoothed = smooth3(levels);
  const points = [];
  for (let i = 1; i < smoothed.length - 1; i++) {
    const sPrev = smoothed[i - 1], sCur = smoothed[i], sNext = smoothed[i + 1];
    if (sPrev == null || sCur == null || sNext == null) continue;
    const isMax = sCur > sPrev && sCur >= sNext;
    const isMin = sCur < sPrev && sCur <= sNext;
    if (!isMax && !isMin) continue;

    const prev = levels[i - 1], cur = levels[i], next = levels[i + 1];
    if (prev == null || cur == null || next == null) continue;

    const denom = prev - 2 * cur + next;
    const dx = denom !== 0 ? 0.5 * (prev - next) / denom : 0;
    const offset = Math.max(-0.5, Math.min(0.5, dx));
    const refinedHour  = i + offset;
    const refinedLevel = cur - 0.25 * (prev - next) * offset;

    points.push({ hourFloat: refinedHour, level: parseFloat(refinedLevel.toFixed(2)) });
  }
  return enforceMinGap(points, levels);
}

function hourFloatToStr(hourFloat) {
  const total = Math.round(hourFloat * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Maré modelada do Open-Meteo Marine API — usada para praias sem tábua BR (ex.: Portugal).
async function getTideFromOpenMeteo(lat, lng, timezone, date) {
  const tz = encodeURIComponent(timezone || "UTC");
  const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&hourly=sea_level_height_msl&timezone=${tz}&start_date=${date}&end_date=${date}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  let json;
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    json = await res.json();
  } finally {
    clearTimeout(timer);
  }
  return tideFromLevels(json?.hourly?.sea_level_height_msl);
}

// Série horária de sea_level_height_msl (Open-Meteo Marine) → preamares/baixa-mares no formato
// da tábua. A previsão chama direto com o dado que já veio no lote marine.
function tideFromLevels(levels) {
  if (!Array.isArray(levels) || levels.filter(v => v != null).length < 2) return null;

  const extrema = findTideExtrema(levels);
  if (extrema.length < 2) return null;

  return extrema.map(p => ({ hour: hourFloatToStr(p.hourFloat), level: p.level }));
}

// Avisa no log (uma vez por porto/ano por instância) que a tábua faltou e a maré veio do Open-Meteo.
const warnedMissing = new Set();
function warnMissingTable(harbor, date, engine) {
  const key = `${engine}|${harbor}|${date.slice(0, 4)}`;
  if (warnedMissing.has(key)) return;
  warnedMissing.add(key);
  console.warn(`[tide] sem tábua da Marinha (${engine}) para ${harbor} em ${date} — usando Open-Meteo`);
}

// `skipRemote`: usado pela previsão (buildForecast), que já recebe o nível do mar no lote do
// Open-Meteo Marine. Sem tábua, devolve null em vez de fazer uma chamada por praia.
// `engine`: força uma versão da tábua (v1/v2) — só para comparar (GET /tide?engine=v1).
async function getTideData(date, beachName, { skipRemote = false, engine } = {}) {
  const beachData = beachName ? getBeach(beachName) : null;
  if (!beachData) return null;

  engine = TIDE_FILES[engine] ? engine : DEFAULT_ENGINE;
  const harbor   = beachData.harbor;
  const cacheKey = harbor ? `tide|${engine}|${harbor}|${date}` : `tide|om|${beachName}|${date}`;

  if (isCacheValid(cache[cacheKey])) return { ...cache[cacheKey].data, cached: true };

  // Tábua oficial (SQLite) quando a praia tem porto; sem porto, ou se o SQLite não tiver a data
  // (ano novo que ainda não entrou, dia faltando como o 16/12), cai na maré modelada do Open-Meteo.
  // Assim o gráfico nunca some numa virada de ano. Ver BEACHES.md, "Maré: como se mantém".
  let tides = harbor ? await getTideFromSQLite(harbor, date, engine) : null;
  let source = tides ? "marinha" : "open-meteo";
  if (!tides && skipRemote) return null;
  if (!tides) {
    if (harbor) warnMissingTable(harbor, date, engine);
    tides = await getTideFromOpenMeteo(beachData.lat, beachData.lng, beachData.timezone, date);
  }
  if (!tides) return null;

  const data = { date, harbor: harbor ?? null, source, ...(harbor && { engine }), tides };
  cache[cacheKey] = { data, expiresAt: get6hTTL() };
  return data;
}

module.exports = { getTideData, tideFromLevels, HARBORS };
