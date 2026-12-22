#!/usr/bin/env node
// Robô de atualização da tábua de maré v1 (taubinha.sqlite).
//
// Desde 12/2026 a maré principal é a v2 (tabua-marinha.sqlite, lida pela gente dos PDFs da
// Marinha). Este robô continua mantendo a v1 atualizada como alternativa (TIDE_ENGINE=v1), mas
// não fica mais vermelho por ano faltando na fonte: o lembrete de ano novo é o check-marinha.js.
//
// Baixa o SQLite público que o dev do tabuamare.api.br gera dos PDFs da Marinha (CHM),
// valida e copia para o nosso arquivo só os anos novos (ou corrigidos, do ano corrente em diante).
// Anos passados nunca mudam. Se a fonte sumir ou vier quebrada, não toca no nosso arquivo.
// Roda todo dia de outubro a fevereiro pelo GitHub Actions (.github/workflows/tides-sync.yml) e pode rodar à mão:
//
//   node scripts/tides/sync.js            # aplica
//   node scripts/tides/sync.js --dry-run  # só mostra o que faria
//
// Saída: código 0 = ok (com ou sem mudança); 1 = fonte indisponível ou inválida. No workflow,
// o 1 vira só aviso no resumo (sem e-mail): quem deixa o job vermelho é a v2.
// Ver BEACHES.md, "Maré: como se mantém".

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const initSqlJs = require("sql.js");
const { all, years, validateYear } = require("./validate");

// TIDES_DB, TIDES_SOURCE_FILE e TIDES_NOW existem só para teste (rodar contra cópias, sem rede).
const DB_PATH = process.env.TIDES_DB || path.join(__dirname, "../../taubinha.sqlite");
const SOURCES = [
  "https://raw.githubusercontent.com/Ddiidev/tabua_mare_api/HEAD/taubinha.sqlite",
  "https://raw.githubusercontent.com/Ddiidev/tabua_mare_convert_pdf2db/HEAD/taubinha.sqlite",
];
const TABLES = ["data_mare", "geo_location", "month_data", "day_data", "hour_data"];
const MAX_SIZE_MB = 25;              // folga para o bundle da Vercel
const KEEP_PAST_YEARS = 1;           // guarda o ano anterior; mais velhos são removidos

const DRY_RUN = process.argv.includes("--dry-run");
const log = (...a) => console.log(...a);
const summary = [];
const note = (line) => { summary.push(line); log(line); };

function writeSummary() {
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Maré\n\n${summary.map(l => `- ${l}`).join("\n")}\n`);
  }
}

function fail(msg) {
  note(`ERRO: ${msg}`);
  writeSummary();
  process.exit(1);
}

// Compara só o conjunto de colunas: a ordem pode mudar na fonte (mudou em 12/2026) e a cópia
// usa as colunas pelo nome.
const columns = (db, table) => all(db, `PRAGMA table_info(${table})`).map(c => c.name).sort().join(",");

// Impressão digital do conteúdo de um ano (independe dos ids e do cabeçalho do arquivo).
function yearHash(db, year) {
  const h = crypto.createHash("sha256");
  const harbors = all(db, `SELECT id, state, harbor_name, id_harbor_state, timezone, card,
      data_collection_institution, mean_level FROM data_mare WHERE year = :y ORDER BY state, harbor_name, id`, { ":y": year });
  for (const d of harbors) {
    h.update(JSON.stringify([d.state, d.harbor_name, d.id_harbor_state, d.timezone, d.card, d.data_collection_institution, d.mean_level]));
    const pts = all(db, `SELECT m.month, d.day, h.hour, h.level FROM hour_data h
        JOIN day_data d ON h.day_data_id = d.id JOIN month_data m ON d.month_data_id = m.id
        WHERE m.data_mare_id = :id ORDER BY m.month, d.day, h.hour`, { ":id": d.id });
    for (const p of pts) h.update(`${p.month}|${p.day}|${p.hour}|${p.level};`);
  }
  return h.digest("hex");
}

// Apaga um ano inteiro (todas as tabelas).
function deleteYear(db, year) {
  const ids = `SELECT id FROM data_mare WHERE year = ${Number(year)}`;
  const months = `SELECT id FROM month_data WHERE data_mare_id IN (${ids})`;
  const days = `SELECT id FROM day_data WHERE month_data_id IN (${months})`;
  db.run(`DELETE FROM hour_data WHERE day_data_id IN (${days})`);
  db.run(`DELETE FROM day_data WHERE id IN (${days})`);
  db.run(`DELETE FROM month_data WHERE id IN (${months})`);
  db.run(`DELETE FROM geo_location WHERE data_mare_id IN (${ids})`);
  db.run(`DELETE FROM data_mare WHERE id IN (${ids})`);
}

// Copia um ano da fonte para o destino, com ids novos (acima do maior id de cada tabela).
function copyYear(src, dst, year) {
  const nextId = (t) => (all(dst, `SELECT COALESCE(MAX(id), 0) AS m FROM ${t}`)[0].m) + 1;
  const base = Object.fromEntries(TABLES.map(t => [t, nextId(t)]));
  const map = Object.fromEntries(TABLES.map(t => [t, new Map()]));

  const insert = (table, row) => {
    const cols = Object.keys(row);
    const stmt = dst.prepare(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(c => ":" + c).join(",")})`);
    stmt.run(Object.fromEntries(cols.map(c => [":" + c, row[c]])));
    stmt.free();
  };
  const remap = (table, row) => {
    const id = base[table] + map[table].size;
    map[table].set(row.id, id);
    return { ...row, id };
  };

  const harbors = all(src, `SELECT * FROM data_mare WHERE year = :y ORDER BY id`, { ":y": year });
  for (const d of harbors) insert("data_mare", remap("data_mare", d));
  const hIds = harbors.map(d => d.id).join(",") || "NULL";

  for (const g of all(src, `SELECT * FROM geo_location WHERE data_mare_id IN (${hIds}) ORDER BY id`))
    insert("geo_location", { ...remap("geo_location", g), data_mare_id: map.data_mare.get(g.data_mare_id) });

  const months = all(src, `SELECT * FROM month_data WHERE data_mare_id IN (${hIds}) ORDER BY id`);
  for (const m of months) insert("month_data", { ...remap("month_data", m), data_mare_id: map.data_mare.get(m.data_mare_id) });
  const mIds = months.map(m => m.id).join(",") || "NULL";

  const days = all(src, `SELECT * FROM day_data WHERE month_data_id IN (${mIds}) ORDER BY id`);
  for (const d of days) insert("day_data", { ...remap("day_data", d), month_data_id: map.month_data.get(d.month_data_id) });
  const dIds = days.map(d => d.id).join(",") || "NULL";

  dst.run("BEGIN");
  for (const h of all(src, `SELECT * FROM hour_data WHERE day_data_id IN (${dIds}) ORDER BY id`))
    insert("hour_data", { ...remap("hour_data", h), day_data_id: map.day_data.get(h.day_data_id) });
  dst.run("COMMIT");
  return harbors.length;
}

async function download(url) {
  if (process.env.TIDES_SOURCE_FILE) return fs.readFileSync(process.env.TIDES_SOURCE_FILE);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.subarray(0, 15).toString() !== "SQLite format 3") throw new Error("não é um arquivo SQLite");
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const SQL = await initSqlJs();
  const local = new SQL.Database(fs.readFileSync(DB_PATH));
  const localYears = years(local);
  const now = process.env.TIDES_NOW ? new Date(process.env.TIDES_NOW) : new Date(); // TIDES_NOW: só teste
  const currentYear = now.getFullYear();
  log(`Nosso arquivo: anos ${localYears.join(", ")}`);

  // Ano que importa agora: o seguinte em out–dez, o corrente em jan–fev (fora disso o cron nem roda).
  // Se ele já está no arquivo e válido, não há o que fazer até a próxima janela (outubro).
  const targetYear = now.getMonth() >= 9 ? currentYear + 1 : currentYear;
  if (localYears.includes(targetYear) && validateYear(local, targetYear).length === 0) {
    note(`Já temos a tábua de ${targetYear}. Nada a fazer até outubro.`);
    writeSummary();
    return;
  }

  // 1. Fonte: o primeiro endereço que responder com um SQLite de schema igual ao nosso.
  let remote = null;
  for (const url of SOURCES) {
    try {
      const db = new SQL.Database(await download(url));
      const diff = TABLES.filter(t => columns(db, t) !== columns(local, t));
      if (diff.length) throw new Error(`schema diferente em ${diff.join(", ")}`);
      remote = db;
      note(`Fonte: ${url} (anos ${years(db).join(", ")})`);
      break;
    } catch (e) {
      note(`Fonte indisponível: ${url} — ${e.message}`);
    }
  }
  if (!remote) fail("nenhuma fonte válida; nosso arquivo não foi alterado");

  // 2. Anos a aplicar: novos, ou do ano corrente em diante com conteúdo diferente.
  let changed = false;
  let rejected = 0;
  for (const year of years(remote)) {
    const isNew = !localYears.includes(year);
    if (!isNew) {
      if (year < currentYear) continue; // ano passado: congelado
      if (yearHash(remote, year) === yearHash(local, year)) continue;
    }
    const problems = validateYear(remote, year);
    if (problems.length) {
      note(`${year}: fonte ${isNew ? "tem o ano" : "mudou o ano"}, mas não passou na validação — ignorado`);
      problems.slice(0, 10).forEach(p => note(`  ${p}`));
      rejected++;
      continue;
    }
    note(`${year}: ${isNew ? "ano novo" : "correção da fonte"} — ${DRY_RUN ? "seria aplicado" : "aplicando"}`);
    if (!DRY_RUN) {
      deleteYear(local, year);
      const n = copyYear(remote, local, year);
      note(`  ${n} portos copiados`);
    }
    changed = true;
  }

  // 3. Limpeza: anos velhos não servem ao app (só mostra hoje + 7 dias).
  for (const year of years(local).filter(y => y < currentYear - KEEP_PAST_YEARS)) {
    note(`${year}: removido (ano passado, fora do que o app usa)`);
    if (!DRY_RUN) deleteYear(local, year);
    changed = true;
  }

  // Só aviso no resumo (v1 é a alternativa; o lembrete que fica vermelho é o da v2, check-marinha.js).
  const neededYear = now.getMonth() === 11 && now.getDate() >= 15 ? currentYear + 1
    : now.getMonth() <= 1 ? currentYear : null;
  const missingNeeded = neededYear && !years(local).includes(neededYear) && !(DRY_RUN && years(remote).includes(neededYear));
  if (missingNeeded) note(`Aviso: a fonte do taubinha ainda não tem ${neededYear}. Não afeta a maré v2.`);

  if (!changed) {
    note("Nada novo na fonte. Nosso arquivo não mudou.");
    if (rejected) fail(`${rejected} ano(s) da fonte recusado(s) na validação; ver acima`);
    writeSummary();
    return;
  }
  if (DRY_RUN) { writeSummary(); return; }

  // 4. Checagem final antes de gravar.
  const integrity = all(local, "PRAGMA integrity_check")[0].integrity_check;
  if (integrity !== "ok") fail(`integridade do SQLite: ${integrity}`);
  for (const year of years(local).filter(y => y >= currentYear)) {
    const problems = validateYear(local, year);
    if (problems.length) fail(`${year} inválido depois da cópia: ${problems.slice(0, 5).join("; ")}`);
  }
  local.run("VACUUM");
  const out = Buffer.from(local.export());
  const mb = out.length / 1024 / 1024;
  if (mb > MAX_SIZE_MB) fail(`arquivo ficaria com ${mb.toFixed(1)} MB (limite ${MAX_SIZE_MB} MB)`);
  fs.writeFileSync(DB_PATH, out);
  note(`Gravado: anos ${years(local).join(", ")}, ${mb.toFixed(1)} MB`);
  // O que passou foi gravado; se algum ano foi recusado, o job ainda fica vermelho para avisar.
  if (rejected) fail(`${rejected} ano(s) da fonte recusado(s) na validação; ver acima`);
  writeSummary();
}

main().catch(e => fail(e.stack || e.message));
