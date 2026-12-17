#!/usr/bin/env node
// Confere a tábua da maré v2 (tabua-marinha.sqlite, lida dos PDFs da Marinha por
// scripts/tides/marinha/importar.py).
//
//   node scripts/tides/check-marinha.js              # valida os anos do corrente em diante
//   node scripts/tides/check-marinha.js --lembrete   # idem + falha a partir de 15/11 se faltar o ano seguinte
//
// O --lembrete roda no GitHub Actions (tides-sync.yml): o job fica vermelho e o GitHub manda
// e-mail, lembrando de baixar os PDFs do ano seguinte (a Marinha publica em outubro).
// TIDES_MARINHA_DB e TIDES_NOW existem para teste. Ver BEACHES.md, "Maré: como se mantém".
const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");
const { all, years, validateYear } = require("./validate");

const DB_PATH = process.env.TIDES_MARINHA_DB || path.join(__dirname, "../../tabua-marinha.sqlite");
const REMIND = process.argv.includes("--lembrete");

const summary = [];
const note = (l) => { summary.push(l); console.log(l); };
function done(code) {
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Maré v2 (PDFs da Marinha)\n\n${summary.map(l => `- ${l}`).join("\n")}\n`);
  }
  process.exit(code);
}

(async () => {
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync(DB_PATH));
  const now = process.env.TIDES_NOW ? new Date(process.env.TIDES_NOW) : new Date();
  const current = now.getFullYear();
  const ys = years(db);
  note(`${path.basename(DB_PATH)}: anos ${ys.join(", ")}`);

  const integrity = all(db, "PRAGMA integrity_check")[0].integrity_check;
  if (integrity !== "ok") { note(`ERRO: integridade do SQLite: ${integrity}`); done(1); }

  let failed = false;
  for (const y of ys.filter(y => y >= current)) {
    const problems = validateYear(db, y);
    if (problems.length) {
      failed = true;
      note(`ERRO: ${y} inválido: ${problems.slice(0, 8).join("; ")}`);
    } else note(`${y}: ok`);
  }
  if (!ys.includes(current)) { failed = true; note(`ERRO: falta o ano corrente (${current}); a maré está vindo do Open-Meteo`); }

  const afterNov15 = now.getMonth() === 11 || (now.getMonth() === 10 && now.getDate() >= 15);
  if (REMIND && afterNov15 && !ys.includes(current + 1)) {
    failed = true;
    note(`ERRO: falta a tábua de ${current + 1}. Baixar os PDFs da Marinha e rodar scripts/tides/marinha/importar.py (ver BEACHES.md).`);
  }
  done(failed ? 1 : 0);
})().catch(e => { note(`ERRO: ${e.stack || e.message}`); done(1); });
