const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { deleteAccount } = require("../services/account");

// Exclui a conta de quem chamou. O id vem só do token: nada do corpo ou da URL é usado,
// então ninguém consegue excluir a conta de outra pessoa.
router.delete("/account", requireAuth, async (req, res) => {
  try {
    await deleteAccount(req.user.id);
    res.json({ deleted: true });
  } catch (err) {
    console.error("[account]", err);
    res.status(500).json({ error: "Não foi possível excluir a conta." });
  }
});

module.exports = router;
