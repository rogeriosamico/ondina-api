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

router.get("/forecast-all", async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: "Data obrigatória." });

  const listKey = `forecast-all|${date}`;
  if (isCacheValid(cache[listKey])) {
    const cached = cache[listKey].data;
    if (cached.loaded === cached.total && !cached.fallback) setCdnCache(res);
    else setCdnCache(res, { maxAge: 60, stale: 600 });
    return res.json(cached);
  }

  const beachNames = Object.keys(BEACHES);
  // Lote multi-coordenada: ~2 chamadas ao Open-Meteo por bloco de 50 praias, em vez de 2 por praia
  // (ver getForecastDataBatch). Com ~120 praias o caminho antigo (lotes de 4 em sequência) não
  // cabia no timeout de 15s do front com cache frio.
  const results = await getForecastDataBatch(beachNames, date);
  const data = results.filter(Boolean);

  const fallback = data.some(b => b.windSource === "met.no");
  const response = { date, beaches: data, total: beachNames.length, loaded: data.length, ...(fallback && { fallback: true }) };

  // Lista completa: 6h. Parcial: 10 min, pra não reconstruir a lista a cada requisição quando uma praia
  // falha. Quando expira, só as praias que faltaram vão ao Open-Meteo (as outras estão no cache por praia).
  // Com vento do plano B: mesma validade curta das praias (ver FALLBACK_TTL_MS).
  if (data.length === beachNames.length && fallback) {
    cache[listKey] = { data: response, expiresAt: Date.now() + FALLBACK_TTL_MS };
    setCdnCache(res, { maxAge: 60, stale: 600 });
  } else if (data.length === beachNames.length) {
    cache[listKey] = { data: response, expiresAt: get6hTTL() };
    setCdnCache(res);
  } else if (data.length > 0) {
    cache[listKey] = { data: response, expiresAt: Date.now() + PARTIAL_TTL_MS };
    setCdnCache(res, { maxAge: 60, stale: 600 });
  }
  if (data.length > 0) {
    saveToDisk();
  }

  res.json(response);
});

module.exports = router;
