import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../prototype/screens/equipo-descanso/EquipoDescanso.html', import.meta.url), 'utf8');
const start = html.indexOf('      function visibleRestRecords()');
const end = html.indexOf('      function renderRestList()', start);
assert.ok(start >= 0 && end > start, 'No se encontró el filtro de descanso');
const records = [
  { id: 'a', kind: 'vacation', staffId: 's1', startDate: '2027-03-01', endDate: '2027-03-05', title: '', notes: '' },
  { id: 'b', kind: 'vacation', staffId: 's2', startDate: '2027-04-01', endDate: '2027-04-02', title: '', notes: '' },
  { id: 'c', kind: 'holiday', staffId: '', startDate: '2027-01-01', endDate: '2027-01-01', title: 'Año Nuevo', notes: '' },
  { id: 'd', kind: 'absence', staffId: 's1', startDate: '2027-05-01', endDate: '2027-05-01', title: 'Permiso', notes: '' },
];
function filter(kind, query = '', staffId = '') {
  const document = { getElementById: id => ({ value: id === 'rest-search' ? query : staffId }) };
  return new Function('document', 'restType', 'restRecords', 'restStaffName', html.slice(start, end) + '\nreturn visibleRestRecords();')(document, kind, () => records, id => ({ s1: 'Ana', s2: 'Luis' }[id] || ''));
}
assert.deepEqual(filter('vacation').map(x => x.id), ['b', 'a']);
assert.deepEqual(filter('vacation', '', 's1').map(x => x.id), ['a']);
assert.deepEqual(filter('absence', 'ana').map(x => x.id), ['d']);
assert.deepEqual(filter('holiday', 'nuevo', 's1').map(x => x.id), ['c']);
const importStart = html.indexOf('      function holidayName(item)');
const importEnd = html.indexOf('      function updateHolidayConfirm()', importStart);
assert.ok(importStart >= 0 && importEnd > importStart, 'No se encontró el procesado de festivos');
const safeSourceUrl = value => { try { const url = new URL(String(value || '')); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; } };
const { prepareHolidayCandidates, holidayExists } = new Function('safeSourceUrl', 'restRecords', html.slice(importStart, importEnd) + '\nreturn { prepareHolidayCandidates, holidayExists };')(safeSourceUrl, () => records);
const data = { year: 2027, municipality: { ine: '28079' }, holidays: [
  { date: '2027-05-15', name: { es: 'San Isidro' }, level: 'local', source: { ref: 'Boletín', url: 'https://example.org/oficial' }, localities: ['Centro'] },
  { date: '2027-01-01', name: { es: 'Año Nuevo' }, source: { url: 'javascript:alert(1)' } },
  { date: '2026-01-01', name: { es: 'Otro año' } },
] };
const candidates = prepareHolidayCandidates(data, 2027, '28079');
assert.deepEqual(candidates.map(x => x.title), ['Año Nuevo', 'San Isidro']);
assert.equal(candidates[0].url, '');
assert.deepEqual(candidates[1].localities, ['Centro']);
assert.equal(candidates[1].url, 'https://example.org/oficial');
assert.equal(holidayExists('2027-01-01'), true);
assert.equal(holidayExists('2027-05-15'), false);
assert.throws(() => prepareHolidayCandidates(data, 2027, '11111'), /inesperada/);
console.log('Descanso: pestañas, filtros y orden de fechas correctos.');
