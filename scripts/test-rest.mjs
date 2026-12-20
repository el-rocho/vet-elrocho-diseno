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
console.log('Descanso: pestañas, filtros y orden de fechas correctos.');
