import assert from 'node:assert/strict';
import fs from 'node:fs';

const origin = 'https://el-rocho.github.io';
async function getJson(url) {
  const response = await fetch(url, { headers: { Origin: origin }, signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, url);
  assert.equal(response.headers.get('access-control-allow-origin'), '*', 'El navegador debe poder consultar la fuente');
  return response.json();
}
const [municipalities, index] = await Promise.all([
  getJson('https://festivos.io/v1/ref/municipios.json'),
  getJson('https://festivos.io/v1/index.json'),
]);
assert.ok(municipalities.municipalities.some(m => m.ine === '28079' && m.name === 'Madrid'));
assert.ok(index.years.includes(2026));
const calendar = await getJson('https://festivos.io/v1/2026/municipio/28079.json');
const html = fs.readFileSync(new URL('../prototype/screens/equipo-descanso/EquipoDescanso.html', import.meta.url), 'utf8');
const searchStart = html.indexOf('      function normalizeSearch(value)');
const searchEnd = html.indexOf('      function clearHolidayPreview()', searchStart);
assert.ok(searchStart >= 0 && searchEnd > searchStart);
const { findMunicipalityMatches } = new Function(html.slice(searchStart, searchEnd) + '\nreturn { findMunicipalityMatches };')();
assert.equal(findMunicipalityMatches(municipalities.municipalities, 'Cuenca')[0]?.ine, '16078', 'Cuenca capital debe aparecer primero');
const start = html.indexOf('      function holidayName(item)');
const end = html.indexOf('      function updateHolidayConfirm()', start);
assert.ok(start >= 0 && end > start);
const safeSourceUrl = value => { try { const url = new URL(String(value || '')); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; } };
const { prepareHolidayCandidates } = new Function('safeSourceUrl', 'restRecords', html.slice(start, end) + '\nreturn { prepareHolidayCandidates };')(safeSourceUrl, () => []);
const candidates = prepareHolidayCandidates(calendar, 2026, '28079');
assert.ok(candidates.length > 0);
assert.ok(candidates.some(item => item.level === 'local' && item.url && item.ref));
assert.ok(candidates.every(item => item.date.startsWith('2026-')));
console.log('Fuente festivos.io: municipio, año, referencias y CORS comprobados.');
