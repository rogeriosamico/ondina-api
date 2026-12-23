const fetch = require("node-fetch");
const { createClient } = require("@supabase/supabase-js");

const POSTHOG_TIMEOUT_MS = 5000;

function supabaseAdmin() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

// Pede ao PostHog para apagar a pessoa, os eventos e as gravações dela. O PostHog aceita o
// pedido na hora e apaga os eventos depois, em lotes.
// Usa a API privada (us.posthog.com), não a de captura (us.i.posthog.com), com chave pessoal
// de escopo person:write.
async function deletePosthogPerson(userId) {
  const key = process.env.POSTHOG_PERSONAL_API_KEY;
  const project = process.env.POSTHOG_PROJECT_ID;
  if (!key || !project) throw new Error("POSTHOG_PERSONAL_API_KEY ou POSTHOG_PROJECT_ID ausente");
  const host = (process.env.POSTHOG_HOST || "https://us.i.posthog.com")
    .replace(/\/$/, "")
    .replace(".i.posthog.com", ".posthog.com");
  const res = await fetch(`${host}/api/projects/${project}/persons/bulk_delete/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ distinct_ids: [userId], delete_events: true, delete_recordings: true }),
    timeout: POSTHOG_TIMEOUT_MS,
  });
  if (!res.ok) throw new Error(`PostHog ${res.status}: ${await res.text()}`);
  // Falhas por pessoa vêm no corpo, mesmo com status 202.
  const { deletion_errors: errors } = await res.json();
  if (errors?.length) throw new Error(`PostHog: ${JSON.stringify(errors)}`);
}

// Exclui a conta e tudo que é da pessoa. Se algo falhar antes de o login ser apagado, o erro
// sobe e dá para chamar de novo sem problema: apagar o que já não existe não é erro.
async function deleteAccount(userId) {
  const db = supabaseAdmin();

  // A foto não sai em cascata. Vai antes do usuário para não sobrar arquivo órfão.
  const { error: photoError } = await db.storage.from("avatars").remove([`${userId}.jpg`]);
  if (photoError) throw photoError;

  for (const table of ["favorites", "alerts"]) {
    const { error } = await db.from(table).delete().eq("user_id", userId);
    if (error) throw error;
  }

  // O perfil sai em cascata (001_profiles.sql).
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error) throw error;

  // A conta já não existe: falha no PostHog não vira erro para a pessoa. O id fica no log
  // para apagar à mão.
  try {
    await deletePosthogPerson(userId).catch(() => deletePosthogPerson(userId));
  } catch (err) {
    console.error(`[account] conta excluída, mas falta apagar no PostHog: ${userId}`, err.message);
  }
}

module.exports = { deleteAccount };
