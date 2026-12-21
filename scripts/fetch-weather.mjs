// GitHub Actions 部署時抓天氣，存成 dist/weather.json（有些網路連不到 open-meteo，改從自己的網站拿）
import { writeFileSync } from 'node:fs';
const LOC = { tokyo: [35.6812, 139.7671], fuji: [35.4983, 138.7690] };
const out = { at: Date.now() };
for (const [k, [la, lo]] of Object.entries(LOC)) {
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=16`);
    const dd = (await r.json()).daily || {}, days = {};
    (dd.time || []).forEach((t, i) => { if (dd.temperature_2m_max[i] != null) days[t] = { hi: dd.temperature_2m_max[i], lo: dd.temperature_2m_min[i], c: dd.weather_code[i], p: dd.precipitation_probability_max ? dd.precipitation_probability_max[i] : null }; });
    out[k] = { at: out.at, days };
  } catch (e) { console.warn('weather', k, e.message); }
}
writeFileSync('dist/weather.json', JSON.stringify(out));
console.log('weather.json', Object.keys(out.tokyo?.days || {}).length, 'days');
