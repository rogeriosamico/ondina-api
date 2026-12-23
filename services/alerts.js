const fetch = require("node-fetch");
const { createClient } = require("@supabase/supabase-js");
const { getForecastData } = require("./forecast");
const { getBeach } = require("../data/beaches");

// Alerta "me avisa quando der Bom", aberto para todo mundo com conta. Roda às 19h de Brasília
// (Vercel Cron) e manda um e-mail por usuário com as praias que estarão Bom AMANHÃ.
// Ver ondina-app/docs/specs/alertas.md.

const APP_URL = (process.env.APP_URL || "https://www.ondina.surf").replace(/\/$/, "");
const FROM = process.env.ALERTS_FROM || "Ondina <onboarding@resend.dev>";

const PT_WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const PT_MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function supabaseAdmin() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

// "Amanhã" no fuso de Brasília, em YYYY-MM-DD.
function tomorrowInBrazil() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function dateLabel(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${PT_WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} de ${PT_MONTHS[d.getUTCMonth()]}`;
}

// Mesmo formato do app (docs/specs/content/formatting.md): 6am, 12pm, 3pm.
function fmtHr(hr) {
  if (hr === 0 || hr === 24) return "12am";
  if (hr === 12) return "12pm";
  return hr < 12 ? `${hr}am` : `${hr - 12}pm`;
}

// Mesmo slug do app (src/lib/constants.js).
function slugify(name) {
  return name.replace(/'/g, "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function beachUrl(beach, date) {
  const params = new URLSearchParams({ data: date, utm_source: "alerta", utm_medium: "email", utm_campaign: "deu_bom" });
  return `${APP_URL}/praia/${slugify(beach)}?${params}`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Tokens do design system (ondina-app/src/index.css), em valores fixos: e-mail não lê CSS vars.
const DS = {
  font: "'Space Grotesk', Arial, Helvetica, sans-serif",
  textPrimary: "#282828",
  textSecondary: "#6C6C6C",
  textInvert: "#F7F7F7",
  textBom: "#009751",
  surfacePrimary: "#F7F7F7",
  surfaceCard: "#FFFFFF",
  surfaceBomGradient: "rgba(0, 151, 81, 0.1)",
  border: "#E7E7E7",
  radiusMinimal: "8px",
  radiusRounded: "16px",
};

function beachCard({ beach, best }, date) {
  const bestRow = best
    ? `<tr><td style="padding-top:16px;">
         <div style="font-size:11px;line-height:16px;color:${DS.textSecondary};">Melhor hora</div>
         <div style="font-size:18px;line-height:24px;font-weight:700;color:${DS.textPrimary};">${fmtHr(best.startHour)}–${fmtHr(best.endHour)}</div>
       </td></tr>`
    : "";
  return `
    <tr><td style="padding-bottom:16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${DS.surfaceCard};border:1.5px solid ${DS.border};border-radius:${DS.radiusRounded};">
        <tr><td style="padding:24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="font-size:18px;line-height:24px;font-weight:700;color:${DS.textPrimary};">${escapeHtml(beach)}</td>
              <td align="right" style="white-space:nowrap;">
                <span style="display:inline-block;padding:4px 8px;border-radius:${DS.radiusMinimal};background:${DS.surfaceBomGradient};color:${DS.textBom};font-size:14px;line-height:20px;font-weight:700;">Bom</span>
              </td>
            </tr>
            <tr><td colspan="2" style="padding-top:4px;font-size:14px;line-height:20px;color:${DS.textSecondary};">Vai surfar!</td></tr>
            ${bestRow.replace("<tr><td", '<tr><td colspan="2"')}
            <tr><td colspan="2" style="padding-top:24px;">
              <a href="${beachUrl(beach, date)}" style="display:block;background:${DS.textPrimary};color:${DS.textInvert};text-align:center;text-decoration:none;font-size:14px;line-height:20px;font-weight:700;padding:14px 24px;border-radius:${DS.radiusMinimal};">Ver previsão completa</a>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </td></tr>`;
}

function buildEmail(items, date) {
  const names = items.map((i) => i.beach);
  const subject = names.length === 1
    ? `Amanhã tá Bom em ${names[0]}`
    : `Amanhã tá Bom em ${names.length} praias suas`;
  const heading = names.length === 1 ? "Amanhã tá Bom" : `Amanhã tá Bom em ${names.length} praias`;
  const preheader = `${names.join(", ")}: vai surfar!`;

  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&display=swap" rel="stylesheet"></head>
  <body style="margin:0;padding:0;background:${DS.surfacePrimary};font-family:${DS.font};">
  <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${DS.surfacePrimary};"><tr><td align="center" style="padding:32px 16px 64px;">
    <table role="presentation" width="100%" style="max-width:480px;font-family:${DS.font};" cellpadding="0" cellspacing="0">
      <tr><td style="padding-bottom:32px;"><h1 style="margin:0;font-size:32px;line-height:40px;font-weight:700;color:${DS.textPrimary};font-family:${DS.font};">Ondina</h1></td></tr>
      <tr><td style="font-size:24px;line-height:32px;font-weight:700;color:${DS.textPrimary};">${escapeHtml(heading)}</td></tr>
      <tr><td style="padding:4px 0 32px;font-size:14px;line-height:20px;color:${DS.textSecondary};">${escapeHtml(dateLabel(date).replace(/^./, (c) => c.toUpperCase()))}</td></tr>
      ${items.map((i) => beachCard(i, date)).join("")}
      <tr><td style="padding-top:16px;border-top:1px solid ${DS.border};font-size:11px;line-height:16px;color:${DS.textSecondary};">
        Você recebe este e-mail porque ligou o alerta dessas praias no Ondina. Pra desligar, vai em <a href="${APP_URL}/alertas" style="color:${DS.textSecondary};">Alertas</a>, no menu.
      </td></tr>
    </table>
  </td></tr></table></body></html>`;

  const text = `Ondina\n\n${heading}: ${dateLabel(date)}\n\n` + items.map(({ beach, best }) =>
    `${beach}: Bom. Vai surfar!${best ? ` Melhor hora: ${fmtHr(best.startHour)}–${fmtHr(best.endHour)}.` : ""}\n${beachUrl(beach, date)}`
  ).join("\n\n");

  return { subject, html, text };
}

async function sendEmail(to, { subject, html, text }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return res.json();
}

// Evento no PostHog (opcional): mede quantos e-mails saem e para quantas praias.
async function capture(event, distinctId, properties) {
  const key = process.env.POSTHOG_TOKEN;
  if (!key) return;
  const host = (process.env.POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/$/, "");
  await fetch(`${host}/capture/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: key, event, distinct_id: distinctId, properties }),
  }).catch(() => {});
}

// dry: não envia nem marca como enviado. force: ignora last_sent_for. date: dia alvo (padrão: amanhã).
async function runAlerts({ dry = false, force = false, date = tomorrowInBrazil() } = {}) {
  if (!dry && !process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY ausente");

  const db = supabaseAdmin();
  // Só alertas ligados: desligados continuam na lista do app, mas não recebem e-mail.
  const { data: alerts, error } = await db
    .from("alerts")
    .select("id, user_id, beach_name, last_sent_for")
    .eq("enabled", true);
  if (error) throw error;

  // E-mail de cada usuário com alerta.
  const emails = {};
  for (const userId of new Set(alerts.map((a) => a.user_id))) {
    const { data } = await db.auth.admin.getUserById(userId);
    const email = data?.user?.email?.toLowerCase();
    if (email) emails[userId] = email;
  }

  // Veredito de amanhã por praia (uma chamada por praia, com o mesmo cache do /forecast).
  const verdicts = {};
  for (const beach of new Set(alerts.filter((a) => emails[a.user_id]).map((a) => a.beach_name))) {
    if (!getBeach(beach)) { verdicts[beach] = { error: "praia desconhecida" }; continue; }
    try {
      const f = await getForecastData(beach, date);
      verdicts[beach] = { cond: f.cond, best: f.bestWindow };
    } catch (err) {
      verdicts[beach] = { error: err.message };
    }
  }

  const report = { date, dry, force, verdicts, emails: [] };
  for (const [userId, email] of Object.entries(emails)) {
    let due = alerts.filter((a) =>
      a.user_id === userId
      && verdicts[a.beach_name]?.cond === "bom"
      && (force || a.last_sent_for !== date));
    if (!due.length) continue;

    // Entre a leitura dos alertas e aqui passa a busca das previsões: confere de novo, para não
    // mandar e-mail a quem excluiu a conta ou desligou o alerta nesse meio tempo.
    const { data: active, error: activeError } = await db
      .from("alerts").select("id").eq("enabled", true).in("id", due.map((a) => a.id));
    if (activeError) {
      report.emails.push({ to: email, error: activeError.message });
      continue;
    }
    const activeIds = new Set(active.map((a) => a.id));
    due = due.filter((a) => activeIds.has(a.id));
    if (!due.length) continue;

    const items = due.map((a) => ({ beach: a.beach_name, best: verdicts[a.beach_name].best }));
    const message = buildEmail(items, date);
    const entry = { to: email, subject: message.subject, beaches: items.map((i) => i.beach) };

    if (!dry) {
      try {
        await sendEmail(email, message);
        await db.from("alerts").update({ last_sent_for: date }).in("id", due.map((a) => a.id));
        await capture("alert_email_sent", userId, { beaches_count: items.length, beaches: entry.beaches, date });
        entry.sent = true;
      } catch (err) {
        entry.error = err.message;
      }
    }
    report.emails.push(entry);
  }
  return report;
}

module.exports = { runAlerts, buildEmail, tomorrowInBrazil };
