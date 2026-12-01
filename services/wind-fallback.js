// Plano B de vento/clima: MET Norway (api.met.no), usado quando o Open-Meteo de clima
// (api.open-meteo.com) cai. O Open-Meteo de ondas (marine-api) é outro serviço e segue valendo.
//
// Devolve um objeto no MESMO formato do windJson do Open-Meteo, para o buildForecast não
// precisar saber de onde veio:
//   { hourly: { wind_speed_10m, wind_direction_10m, temperature_2m, weather_code }, daily: { sunrise, sunset } }
//
// Diferenças que o formato esconde:
// - MET dá vento em m/s; aqui vira km/h (unidade do Open-Meteo e dos thresholds do SURF_CONFIG).
// - MET é hora a hora só nos ~2,5 primeiros dias, depois de 6 em 6h: interpolamos.
// - MET não traz horas que já passaram; nas pontas repetimos o valor mais próximo.
// - weather_code: o símbolo do MET vira um código WMO aproximado (o app só usa faixas).
// - Nascer/pôr do sol: calculados aqui (fórmula da NOAA), MET não devolve.
//
// Termos do MET: User-Agent identificando o app, coordenadas com no máximo 4 casas,
// respeitar cache. Uma resposta serve para todos os dias, então cacheamos por coordenada.

const fetch = require("node-fetch");

const USER_AGENT = process.env.MET_USER_AGENT || "ondina-api/1.0 (+https://www.ondina.surf)";
const TTL_MS = 60 * 60 * 1000;
const CONCURRENCY = 8;
const metCache = new Map(); // "lat,lng" → { expiresAt, timeseries }

async function fetchMet(lat, lng) {
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  const hit = metCache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.timeseries;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const [la, lo] = key.split(",");
    const res = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${la}&lon=${lo}`, {
      headers: { "User-Agent": USER_AGENT },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`MET Norway HTTP ${res.status}`);
    const json = await res.json();
    const timeseries = json?.properties?.timeseries;
    if (!Array.isArray(timeseries) || !timeseries.length) throw new Error("MET Norway sem timeseries");
    metCache.set(key, { expiresAt: Date.now() + TTL_MS, timeseries });
    return timeseries;
  } finally {
    clearTimeout(timer);
  }
}

// Diferença (ms) entre o relógio local do fuso e UTC, num instante.
function tzOffsetMs(timeZone, utcMs) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(utcMs)).map(p => [p.type, p.value])
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return asUtc - utcMs;
}

// Símbolo do MET → código WMO aproximado (o app agrupa: ≤2 sol, ≤48 nuvem, ≤82 chuva, resto trovoada).
function symbolToWmo(symbol) {
  if (!symbol) return null;
  const s = symbol.replace(/_(day|night|polartwilight)$/, "");
  if (s.includes("thunder")) return 95;
  if (s === "clearsky") return 0;
  if (s === "fair") return 1;
  if (s === "partlycloudy") return 2;
  if (s === "cloudy") return 3;
  if (s === "fog") return 45;
  if (s.includes("snow")) return s.includes("showers") ? 85 : 73;
  if (s.includes("sleet")) return 67;
  if (s.includes("showers")) return s.startsWith("heavy") ? 82 : s.startsWith("light") ? 80 : 81;
  if (s.includes("rain")) return s.startsWith("heavy") ? 65 : s.startsWith("light") ? 61 : 63;
  return 3;
}

const point = (t) => {
  const d = t.data.instant.details;
  const sym = t.data.next_1_hours?.summary?.symbol_code ?? t.data.next_6_hours?.summary?.symbol_code;
  return {
    ms: Date.parse(t.time),
    speed: d.wind_speed != null ? d.wind_speed * 3.6 : null,
    dir: d.wind_from_direction ?? null,
    temp: d.air_temperature ?? null,
    code: symbolToWmo(sym),
  };
};

// Valor no instante `ms`: interpola entre os pontos vizinhos; fora da série, o mais próximo.
function sampleAt(points, ms) {
  if (ms <= points[0].ms) return points[0];
  const last = points[points.length - 1];
  if (ms >= last.ms) return last;
  let i = 1;
  while (points[i].ms < ms) i++;
  const a = points[i - 1], b = points[i];
  const f = (ms - a.ms) / (b.ms - a.ms);
  const lerp = (x, y) => (x == null || y == null ? x ?? y : x + (y - x) * f);
  // Direção pelo caminho mais curto do círculo (350° → 10° passa por 0°, não por 180°).
  let dir = null;
  if (a.dir != null && b.dir != null) {
    const delta = ((b.dir - a.dir + 540) % 360) - 180;
    dir = (a.dir + delta * f + 360) % 360;
  } else dir = a.dir ?? b.dir;
  return { speed: lerp(a.speed, b.speed), dir, temp: lerp(a.temp, b.temp), code: f < 0.5 ? a.code : b.code };
}

// Nascer e pôr do sol (hora local decimal) pela aproximação da NOAA. Erro de ~1 min, sobra.
function sunTimes(lat, lng, date, offsetHours) {
  const [y, m, d] = date.split("-").map(Number);
  const rad = Math.PI / 180;
  const n = Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86400000);
  const g = (2 * Math.PI / 365) * (n - 1);
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const cosH = (Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl))) - Math.tan(lat * rad) * Math.tan(decl);
  const ha = Math.acos(Math.max(-1, Math.min(1, cosH))) / rad;
  const noonUtcMin = 720 - 4 * lng - eqTime;
  const toLocal = (utcMin) => (utcMin / 60 + offsetHours + 24) % 24;
  return { sunrise: toLocal(noonUtcMin - 4 * ha), sunset: toLocal(noonUtcMin + 4 * ha) };
}

const isoLocal = (date, hourDecimal) => {
  const h = Math.floor(hourDecimal);
  const min = Math.round((hourDecimal - h) * 60);
  return `${date}T${String(h).padStart(2, "0")}:${String(Math.min(min, 59)).padStart(2, "0")}`;
};

async function getWindFallback({ lat, lng }, timezone, date) {
  const points = (await fetchMet(lat, lng)).map(point);
  const [y, m, d] = date.split("-").map(Number);
  const offset = tzOffsetMs(timezone, Date.UTC(y, m - 1, d, 12));

  const hourly = { wind_speed_10m: [], wind_direction_10m: [], temperature_2m: [], weather_code: [] };
  for (let h = 0; h < 24; h++) {
    const s = sampleAt(points, Date.UTC(y, m - 1, d, h) - offset);
    hourly.wind_speed_10m.push(s.speed != null ? Math.round(s.speed * 10) / 10 : null);
    hourly.wind_direction_10m.push(s.dir != null ? Math.round(s.dir) : null);
    hourly.temperature_2m.push(s.temp != null ? Math.round(s.temp * 10) / 10 : null);
    hourly.weather_code.push(s.code);
  }
  const sun = sunTimes(lat, lng, date, offset / 3600000);
  return {
    hourly,
    daily: { sunrise: [isoLocal(date, sun.sunrise)], sunset: [isoLocal(date, sun.sunset)] },
    source: "met.no",
  };
}

// Vários locais com concorrência limitada (o MET pede gentileza: sem rajada de 100 requisições).
// Devolve um array na ordem de `coords`, com null onde falhou.
async function getWindFallbackMany(coords, timezone, date) {
  const out = new Array(coords.length).fill(null);
  let next = 0;
  async function worker() {
    while (next < coords.length) {
      const i = next++;
      try {
        out[i] = await getWindFallback(coords[i], timezone, date);
      } catch (err) {
        console.error(`[wind-fallback] ${coords[i].lat},${coords[i].lng}: ${err.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, coords.length) }, worker));
  return out;
}

module.exports = { getWindFallback, getWindFallbackMany, sunTimes, symbolToWmo };
