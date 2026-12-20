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
const searchStart = html.indexOf('      function normalizeSearch(value)');
const searchEnd = html.indexOf('      function clearHolidayPreview()', searchStart);
assert.ok(searchStart >= 0 && searchEnd > searchStart, 'No se encontró el buscador municipal');
const { findMunicipalityMatches } = new Function(html.slice(searchStart, searchEnd) + '\nreturn { findMunicipalityMatches };')();
const municipalities = [
  ...Array.from({ length: 40 }, (_, i) => ({ ine: String(16001 + i), name: 'Municipio ' + i, province_name: 'Cuenca' })),
  { ine: '16078', name: 'Cuenca', province_name: 'Cuenca' },
  { ine: '47059', name: 'Cuenca de Campos', province_name: 'Valladolid' },
  { ine: '02003', name: 'Alcalá del Júcar', province_name: 'Albacete' },
];
assert.equal(findMunicipalityMatches(municipalities, 'cuenca')[0].ine, '16078');
assert.equal(findMunicipalityMatches(municipalities, '16078')[0].ine, '16078');
assert.equal(findMunicipalityMatches(municipalities, 'alcala')[0].ine, '02003');
assert.equal(findMunicipalityMatches(municipalities, 'cuenca').length, 30);
const listStart = html.indexOf('      function renderRestList()');
const listEnd = html.indexOf('      function renderRestDetail()', listStart);
assert.ok(listStart >= 0 && listEnd > listStart);
const dom = { 'rest-list-header': {}, 'rest-new-label': {}, 'rest-list': {} };
const buttons = {
  '[data-rest-id]': { dataset: { restId: 'h1' } },
  '[data-rest-review]': { dataset: { restReview: 'h1' } },
  '[data-rest-delete]': { dataset: { restDelete: 'h1' } },
};
Object.values(buttons).forEach(button => { button.addEventListener = (_, handler) => { button.click = handler; }; });
const documentMock = { getElementById: id => dom[id], querySelectorAll: selector => buttons[selector] ? [buttons[selector]] : [] };
const imported = { id: 'h1', kind: 'holiday', title: 'Festivo', startDate: '2027-01-01', endDate: '2027-01-01', notes: 'Nota visible', holidaySource: { ref: 'BOE' }, reviewed: false };
const mockState = { restEvents: [imported, { id: 'h2', kind: 'holiday' }] };
let writes = 0;
let allowDelete = false;
const listApi = new Function('document', 'state', 'saveState', 'confirm', 'window', 'escHtml', 'restDates', 'restStaffName', 'restStaff', 'REST_TYPES', 'renderRestDetail', 'renderRest',
  'let restType = "holiday", selectedRestId = null; const restRecords = () => state.restEvents; const visibleRestRecords = () => state.restEvents.filter(x => x.id === "h1");\n' + html.slice(listStart, listEnd) + '\nreturn { renderRestList };'
)(documentMock, mockState, () => { writes++; }, () => allowDelete, {}, value => String(value ?? ''), record => record.startDate, () => '', () => null, {}, () => {}, () => {});
listApi.renderRestList();
assert.match(dom['rest-list-header'].innerHTML, /Notas/);
assert.match(dom['rest-list'].innerHTML, /Nota visible/);
buttons['[data-rest-review]'].click();
assert.equal(imported.reviewed, true);
buttons['[data-rest-review]'].click();
assert.equal(imported.reviewed, false);
assert.equal(writes, 2);
buttons['[data-rest-delete]'].click();
assert.equal(mockState.restEvents.length, 2);
allowDelete = true;
buttons['[data-rest-delete]'].click();
assert.deepEqual(mockState.restEvents.map(record => record.id), ['h2']);
const modalStart = html.indexOf('      function openRestModal(record)');
const modalEnd = html.indexOf("      document.getElementById('rest-form').addEventListener('submit'", modalStart);
assert.ok(modalStart >= 0 && modalEnd > modalStart);
const modalElements = Object.create(null);
const modalDocument = { getElementById: id => modalElements[id] || (modalElements[id] = {}) };
const modal = { hidden: true };
const openModal = new Function('document', 'state', 'restModal', 'escHtml', 'REST_TYPES',
  'let restType = "absence";\n' + html.slice(modalStart, modalEnd) + '\nreturn openRestModal;'
)(modalDocument, { staff: [{ id: 's1', name: 'Ana', active: true }] }, modal, value => String(value ?? ''), { absence: { singular: 'ausencia' } });
openModal({ id: 'old', staffId: 's1', title: 'Motivo anterior', startDate: '2027-01-01', endDate: '2027-01-01' });
assert.equal(modalElements['rest-reason'].value, 'Motivo anterior');
assert.match(modalElements['rest-reason'].innerHTML, /Motivo anterior \(valor anterior\)/);
for (const reason of ['Asuntos propios', 'Ausencia justificada', 'Formación', 'Baja médica', 'Otro']) assert.ok(modalElements['rest-reason'].innerHTML.includes(reason));
assert.equal(modalElements['rest-reason-field'].hidden, false);
assert.equal(modalElements['rest-title-field'].hidden, true);
console.log('Descanso: pestañas, filtros y orden de fechas correctos.');
