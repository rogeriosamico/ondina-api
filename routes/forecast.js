const express = require("express");
const router = express.Router();
const { getForecastData, getForecastDataBatch, FALLBACK_TTL_MS } = require("../services/forecast");
const { getBeach, BEACHES } = require("../data/beaches");
const { cache, isCacheValid, get6hTTL, saveToDisk, setCdnCache } = require("../lib/cache");

const PARTIAL_TTL_MS = 10 * 60 * 1000;

router.get("/forecast", async (req, res) => {
  const { beach, date } = req.query;
  if (!beach || !getBeach(beach)) return res.status(400).json({ error: "Praia inválida." });
  if (!date) return res.status(400).json({ error: "Data obrigatória." });
  try {
    const debug = req.query.debug === "1";
    const data = await getForecastData(beach, date, { debug });
    if (!debug) {
      saveToDisk();
      // Com vento do plano B, a CDN guarda pouco para voltar logo ao Open-Meteo.
      if (data.windSource === "met.no") setCdnCache(res, { maxAge: 60, stale: 600 });
      else setCdnCache(res);
    }
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar dados." });
  }
});

// Lista parcial ou com vento do plano B: pouco tempo "fresca" na CDN, mas pode ser servida
// vencida por 30 min enquanto a CDN busca a nova em segundo plano (ninguém fica esperando).
const SHORT_CDN = { maxAge: 60, stale: 1800 };

// Monta a lista de uma data. Requisições simultâneas para a mesma data (inclusive o retry do
// front, que desiste em 15s) esperam a mesma promessa em vez de reconstruir tudo de novo.
const inflight = new Map();

async function buildForecastAll(date) {
  const beachNames = Object.keys(BEACHES);
  // Lote multi-coordenada: ~2 chamadas ao Open-Meteo por bloco de 50 praias, em vez de 2 por praia
  // (ver getForecastDataBatch).
  const results = await getForecastDataBatch(beachNames, date);
  const data = results.filter(Boolean);

  const fallback = data.some(b => b.windSource === "met.no");
  const response = { date, beaches: data, total: beachNames.length, loaded: data.length, ...(fallback && { fallback: true }) };

  // Lista completa: 6h. Parcial: 10 min, pra não reconstruir a lista a cada requisição quando uma praia
  // falha. Quando expira, só as praias que faltaram vão ao Open-Meteo (as outras estão no cache por praia).
  // Com vento do plano B: mesma validade curta das praias (ver FALLBACK_TTL_MS).
  const listKey = `forecast-all|${date}`;
  if (data.length === beachNames.length && fallback) {
    cache[listKey] = { data: response, expiresAt: Date.now() + FALLBACK_TTL_MS };
  } else if (data.length === beachNames.length) {
    cache[listKey] = { data: response, expiresAt: get6hTTL() };
  } else if (data.length > 0) {
    cache[listKey] = { data: response, expiresAt: Date.now() + PARTIAL_TTL_MS };
  }
  if (data.length > 0) saveToDisk();
  return response;
}

function getForecastAll(date) {
  const listKey = `forecast-all|${date}`;
  if (isCacheValid(cache[listKey])) return Promise.resolve(cache[listKey].data);
  if (!inflight.has(date)) {
    inflight.set(date, buildForecastAll(date).finally(() => inflight.delete(date)));
  }
  return inflight.get(date);
}

// `fields=summary`: só o que as listas do app usam (nome e veredito de cada praia), ~25x menor.
// Sem o parâmetro, devolve as 24 horas de cada praia (o prerender do build usa).
function summarize(response) {
  return { ...response, beaches: response.beaches.map(b => ({ beach: b.beach, cond: b.cond })) };
}

router.get("/forecast-all", async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: "Data obrigatória." });

  try {
    const response = await getForecastAll(date);
    if (response.loaded === 0) res.set("Cache-Control", "no-store"); // tudo falhou: não guardar
    else if (response.loaded === response.total && !response.fallback) setCdnCache(res);
    else setCdnCache(res, SHORT_CDN);
    res.json(req.query.fields === "summary" ? summarize(response) : response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar dados." });
  }
});

module.exports = router;
