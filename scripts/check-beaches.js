// Barra praia incompleta: toda praia precisa de perfil (swell, período, vento terral e tamanho) e ficha de pesquisa.
// Rodar: npm run check:beaches. Também roda no GitHub a cada push (.github/workflows/check-beaches.yml).
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { BEACHES } = require("../data/beaches");
const { BEACH_PROFILES } = require("../data/beach-profiles");

const DIRS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
const TIDES = ["low", "mid", "high"];
const fichas = readFileSync(join(__dirname, "../docs/fichas-praias.md"), "utf8").normalize("NFC").split(/^## /m);
const errors = [];

const validList = (list, valid) => Array.isArray(list) && list.length > 0 && list.every((v) => valid.includes(v));
const spread = (a, b) => {
  const d = Math.abs(DIRS.indexOf(a) - DIRS.indexOf(b)) * 45;
  return Math.min(d, 360 - d);
};

for (const name of Object.keys(BEACHES)) {
  const fail = (msg) => errors.push(`${name}: ${msg}`);
  const p = BEACH_PROFILES[name];
  if (!p) { fail("sem perfil em data/beach-profiles.js"); continue; }
  if (!validList(p.idealSwellDirs, DIRS)) fail("idealSwellDirs ausente ou inválido");
  if (typeof p.minPeriod !== "number") fail("minPeriod ausente");
  if (!validList(p.offshoreDirs, DIRS)) fail("offshoreDirs (vento terral) ausente ou inválido");
  else if (p.offshoreDirs.some((a) => p.offshoreDirs.some((b) => spread(a, b) > 90))) fail("offshoreDirs com mais de 90° entre si");
  const { flat, marola, bom } = p.heights || {};
  if (![flat, marola, bom].every((v) => typeof v === "number")) fail("heights (tamanho da onda: flat, marola, bom) ausente");
  else if (!(flat >= 0.2 && flat < marola && marola < bom && bom <= 4)) fail("heights fora de ordem ou do intervalo 0,2 a 4 m");
  for (const key of ["idealTide", "badTide"]) if (p[key] && !validList(p[key], TIDES)) fail(`${key} inválido`);

  const ficha = fichas.find((f) => f.startsWith(`${name.normalize("NFC")} — `));
  if (!ficha) fail("sem ficha em docs/fichas-praias.md");
  else if (!/^- Vento offshore: .+\((fonte|deduzido)/m.test(ficha)) fail("ficha sem a origem do vento offshore (fonte ou deduzido)");
  if (ficha && !/^- Tamanho da onda: .+\((fonte|deduzido)/m.test(ficha)) fail("ficha sem a origem do tamanho da onda (fonte ou deduzido)");
}
for (const name of Object.keys(BEACH_PROFILES)) if (!BEACHES[name]) errors.push(`${name}: perfil sem praia em data/beaches.js`);

if (errors.length) {
  console.error(`[check-beaches] ${errors.length} problema(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`[check-beaches] ${Object.keys(BEACHES).length} praias completas`);
