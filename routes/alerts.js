const express = require("express");
const router = express.Router();
const { runAlerts } = require("../services/alerts");

// Chamado pelo Vercel Cron (vercel.json), que manda "Authorization: Bearer <CRON_SECRET>".
// Para testar à mão: curl -H "Authorization: Bearer $CRON_SECRET" ".../alerts/run?dry=1"
// Parâmetros: dry=1 (não envia), force=1 (reenvia mesmo se já mandou), date=YYYY-MM-DD.
router.get("/alerts/run", async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: "Não autorizado." });
  }
  const { dry, force, date } = req.query;
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({ error: "Data inválida." });
  try {
    const report = await runAlerts({ dry: dry === "1", force: force === "1", ...(date ? { date } : {}) });
    res.json(report);
  } catch (err) {
    console.error("[alerts]", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
