// Validação de um ano de tábua (schema do taubinha.sqlite / tabua-marinha.sqlite), usada pelo
// robô do taubinha (sync.js, v1) e pela tábua lida dos PDFs (check-marinha.js e importar.py, v2).
const { HARBORS } = require("../../services/tide");

const MAX_MISSING_DAYS = 3;          // a tábua oficial às vezes vem sem algum dia (ex.: 16/12/2026 no taubinha)
const LEVEL_RANGE = [-1.5, 8.5];     // São Luís passa de 6 m; nada no Brasil passa disso

const all = (db, sql, params = {}) => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
};

const years = (db) => all(db, "SELECT DISTINCT year FROM data_mare ORDER BY year").map(r => r.year);

// Ano utilizável pelo app: todos os portos do HARBORS presentes, dias completos, alturas plausíveis.
function validateYear(db, year) {
  const problems = [];
  const daysInYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  for (const [code, { state, name }] of Object.entries(HARBORS)) {
    const harbor = all(db, `SELECT id FROM data_mare WHERE state = :s AND harbor_name LIKE :n AND year = :y ORDER BY id LIMIT 1`,
      { ":s": state, ":n": name, ":y": year })[0];
    if (!harbor) { problems.push(`${code}: porto ausente (${name.replace("%", "")})`); continue; }
    const days = all(db, `SELECT m.month, d.day, COUNT(h.id) AS n, MIN(h.level) AS lo, MAX(h.level) AS hi
        FROM day_data d JOIN month_data m ON d.month_data_id = m.id
        LEFT JOIN hour_data h ON h.day_data_id = d.id
        WHERE m.data_mare_id = :id GROUP BY m.month, d.day`, { ":id": harbor.id });
    const missing = daysInYear - days.length;
    if (missing > MAX_MISSING_DAYS) problems.push(`${code}: faltam ${missing} dias`);
    const bad = days.filter(d => d.n < 2 || d.n > 8);
    if (bad.length > MAX_MISSING_DAYS) problems.push(`${code}: ${bad.length} dias com extremos fora de 2–8`);
    const out = days.filter(d => d.lo < LEVEL_RANGE[0] || d.hi > LEVEL_RANGE[1]);
    if (out.length) problems.push(`${code}: ${out.length} dias com altura fora de ${LEVEL_RANGE.join(" a ")} m`);
  }
  return problems;
}

module.exports = { all, years, validateYear, MAX_MISSING_DAYS, LEVEL_RANGE };
