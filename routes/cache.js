const express = require("express");
const router = express.Router();
const { cache } = require("../lib/cache");

// Esvaziar o cache força a próxima lista a ser montada do zero (o caminho lento),
// então exige o mesmo segredo do cron: curl -H "Authorization: Bearer $CRON_SECRET" .../clear-cache
router.get("/clear-cache", (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: "Não autorizado." });
  }
  const count = Object.keys(cache).length;
  for (const key in cache) delete cache[key];
  res.json({ cleared: count });
});

module.exports = router;
