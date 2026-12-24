export function consultationsView(modeArg=false) {
  const viewKind=modeArg==='grooming'?'grooming':modeArg?'sales':'consultations';
  const isCommerce=viewKind!=='consultations', isGrooming=viewKind==='grooming';
  const $=id=>document.getElementById(id), billing=isGrooming?groomingBilling():isCommerce?salesBilling():consultationBilling(), esc=escHtml;
  const prefix=isGrooming?'grooming':isCommerce?'sale':'consultation', field=name=>$(prefix+'-'+name), association=isCommerce?$(prefix+'-pet-filter'):null;
  const from=field('date-from'), to=field('date-to'), query=$(isCommerce?prefix+'-search-input':'consultation-search');
  const status=field('status-filter'), mode=$('mode'), list=$(prefix+'s-list'), all=$('select-all');
  const datasetKey=isGrooming?'groomingId':isCommerce?'saleId':'visitId';
  const notice=msg=>{ $('notice').textContent=msg; $('notice').hidden=!msg; };
  const showPdf=consultationPdf(billing,notice);
  const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const terms=s=>norm(s).split(/\s+/).filter(Boolean);
  const matches=(text,words)=>words.every(w=>text.includes(w));
  const icon=text=>`<span aria-hidden="true" class="material-symbols-outlined">${text}</span>`;
  const selected=new Set(), size=12;
  let page=1, card='all', range='', rows=[], results=[], lookup;
  let draftFilterId=!isCommerce?(new URLSearchParams(location.search).get('draftId')||''):'';
  function updateIndex(){
    rows=billing.index(state);
    lookup=new Map(rows.map(r=>[r.v.id,r]));
    for(const r of rows){
      if(isCommerce){r.search=norm(r.search);continue;}
      const {v,pet,owner,payer,doc}=r;
      r.search=norm([v.id,v.date,v.type,v.reason,v.diagnosis,v.treatment,v.vet,v.status,v.billingStatus,pet?.name,owner?.name,payer?.name,doc?.id,...r.items.map(i=>i.desc)].join(' '));
    }
  }
  updateIndex();

  // Resultados acotados, texto libre hasta elegir, ID exacto después de elegir.
  function finder(kind,records){
    const input=isCommerce&&kind==='pet'?$(prefix+'-pet-search'):field(kind+'-filter'), box=$(kind+'-hits');
    const choices=new Map(records.map(rec=>[rec.id,{...rec,search:norm([rec.name,rec.detail,rec.extra].join(' '))}]));
    let id='',hits=[],active=-1;
    function close(){box.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;}
    function open(){
      close();const words=terms(input.value);if(!words.length || id)return;
      hits=[];
      for(const entry of choices.values()){
        if(matches(entry.search,words)) hits.push(entry);
        if(hits.length===8)break;
      }
      box.innerHTML=hits.map((h,i)=>`<button role="option" id="${kind}-hit-${i}" data-hit="${i}" tabindex="-1"><b>${esc(h.name)}</b><small>${esc(h.detail)}</small></button>`).join('') || '<small class="p-2">Sin coincidencias</small>';
      box.hidden=false;input.setAttribute('aria-expanded','true');
    }
    function choose(i){ const h=hits[i]; if(!h)return;id=h.id;input.value=h.name;close();changeFilters(); }
    input.oninput=()=>{id='';open();changeFilters();};input.onfocus=open;input.onblur=close;
    input.onkeydown=e=>{
      if(e.key==='Escape' && !box.hidden){e.preventDefault();close();}
      if(e.key==='Enter' && active>=0){e.preventDefault();choose(active);}
      if(!['ArrowDown','ArrowUp'].includes(e.key))return;
      if(box.hidden)open(); if(box.hidden || !hits.length)return;
      e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;
      Array.from(box.children).forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));
      input.setAttribute('aria-activedescendant',box.children[active].id);box.children[active].scrollIntoView({block:'nearest'});
    };
    box.onmousedown=e=>e.preventDefault();
    box.onclick=e=>{const el=e.target.closest('[data-hit]');if(el)choose(Number(el.dataset.hit));};
    return {clear(){input.value='';id='';close();},filter(){
      const words=terms(input.value);
      return key=>id ? key===id : matches(choices.get(key)?.search || '',words);
    }};
  }
  const clients=new Map(state.clients.map(c=>[c.id,c]));
  const petFinder=finder('pet',state.pets.map(p=>({id:p.id,name:p.name,detail:[p.species,clients.get(p.clientId)?.name,p.chip].filter(Boolean).join(' · ')})));
  const clientFinder=finder('client',(isCommerce?[getClientById('walkin'),...state.clients]:state.clients).map(c=>({id:c.id,name:c.name,detail:[c.phone,c.dni].filter(Boolean).join(' · '),extra:[c.phone2,...[c.phone,c.phone2,c.dni].map(s=>String(s||'').replace(/\W/g,''))].join(' ')})));
  function changeFilters(){page=1;selected.clear();notice('');render();}
  if(association)association.onchange=changeFilters;
  for(const field of [from,to,query,mode,status])field.oninput=()=>{if(field===from||field===to)range='';changeFilters();};
  field('reset').onclick=()=>{
    from.value=to.value=query.value=mode.value=status.value=range=''; card='all'; draftFilterId='';
    if(association)association.value='';
    petFinder.clear();clientFinder.clear();changeFilters();
  };
  const ranges=document.querySelectorAll('#filters [data-range]');
  for(const b of ranges)b.onclick=()=>{
    const a=new Date(),z=new Date(a);range=b.dataset.range;
    if(range==='yesterday'){a.setDate(a.getDate()-1);z.setTime(+a);}
    if(range==='week'){a.setDate(a.getDate()-(a.getDay()+6)%7);z.setTime(+a);z.setDate(z.getDate()+6);}
    if(range==='month'){a.setDate(1);z.setMonth(z.getMonth()+1,0);}
    from.value=billing.day(a);to.value=billing.day(z);changeFilters();
  };
  field('summary').onclick=e=>{const b=e.target.closest('[data-card]');if(b){card=b.dataset.card;changeFilters();}};
  function summary(filtered){
    const groups=isGrooming?[['all','Todos los servicios'],['pending','Borradores para facturar'],['issued','Facturados'],['other','Revisar']]:isCommerce?[['all','Todas las ventas'],['pending','Borradores para facturar'],['issued','Facturadas'],['other','Revisar']]:[['all','Todas las consultas'],['pending','Borradores para facturar'],['issued','Facturadas'],['free','Sin cargo']];
    field('summary').innerHTML=groups.map(([key,label])=>{
      const subset=key==='all'?filtered:filtered.filter(r=>r.kind===key);
      const total=subset.reduce((s,r)=>s+(r.kind==='free'?0:r.total),0);
      return `<button class="box" data-card="${key}" aria-pressed="${card===key}"><span>${label}</span><strong>${subset.length}</strong><small>${fmtEuro(total)}</small></button>`;
    }).join('');
  }
  function action(key,description,symbol){
    return `<button class="btn ${key==='issue'?'primary':''}" data-${key} title="${esc(description)}" aria-label="${esc(description)}">${icon(symbol)}</button>`;
  }
  function rowHtml(r){
    if(isGrooming)return groomingRow(r,selected.has(r.v.id),action);
    if(isCommerce)return saleRow(r,selected.has(r.v.id),action);
    const {v,owner,payer,pet,monthly,doc,kind,reason}=r;
    const label=kind==='issued'?'Facturada':kind==='free'?'Sin cargo':doc?.isDraft || v.billingStatus==='Borrador'?'Borrador':'Revisar';
    const detail=kind==='issued'?[doc.id,doc.status==='Anulada'?'Anulada':doc.documentType==='Recapitulativa'?'Mensual':''].filter(Boolean).join(' · '):doc?.paidAmount>0?'Cobrado: '+fmtEuro(doc.paidAmount):kind==='other'&&reason!=='Consulta sin finalizar'?reason:'';
    const buttons=kind==='pending'?action('issue','Facturar · '+(pet?.name||v.id),'receipt_long'):
      kind==='issued'?action('view','Ver factura '+doc.id,'visibility')+action('download','Descargar PDF '+doc.id,'download'):'';
    const petText=[pet?.name,pet?.species].filter(Boolean).join(' · ');
    return `<article data-visit-id="${esc(v.id)}" class="visit-row hover:bg-light-surface-container-low">
      <input type="checkbox" aria-label="Seleccionar ${esc(pet?.name)} · ${esc(v.id)}" ${selected.has(v.id)?'checked':''}>
      <div class="date">${esc(formatIsoDateEs(r.date)||v.date||'Sin fecha')}<small>${esc(v.time)}</small></div>
      <a data-open-consultation href="../consulta-visita/ConsultaVisita.html?visitId=${encodeURIComponent(v.id)}&from=consultas" class="block text-light-primary font-medium" title="${esc(v.reason || v.diagnosis || v.type)}"><span class="block truncate">${esc(v.type || 'Consulta / Visita')}${v.batchId?` <span class="monthly" title="Generada en Consultas en Lote ${esc(v.batchId)}">${icon('layers')} Lote</span>`:''}</span><small class="truncate">${esc(petText||'Sin mascota')}</small><small class="truncate">${esc(v.reason || v.diagnosis)}</small></a>
      <div><a class="block truncate" title="${esc(owner?.name)}" href="../clientes/Clientes.html?clientId=${encodeURIComponent(v.clientId)}">${esc(owner?.name||'Sin cliente')}</a>${payer && payer.id!==v.clientId?`<small title="${esc(payer.name)}" class="truncate">Paga: ${esc(payer.name)}</small>`:''}${monthly?`<span class="monthly" title="Facturación recapitulativa mensual">${icon('calendar_month')} Mensual</span>`:''}</div>
      <span class="clinical text-label-sm justify-self-start rounded px-1.5 py-0.5 ${badgeClassFor(v.status||'')}">${esc(v.status||'Sin estado')}</span>
      <span class="price">${fmtEuro(kind==='free'?0:r.total)}</span>
      <div class="bill ${kind}" data-invoice-status>${label}<small class="font-normal">${esc(detail)}</small></div>
      <div class="actions flex justify-end gap-1">${buttons}</div>
    </article>`;
  }
  function render(){
    const petOk=petFinder.filter(),clientOk=clientFinder.filter(),words=terms(query.value);
    const filtered=rows.filter(r=> (!from.value || r.date>=from.value) && (!to.value || r.date && r.date<=to.value)
      && (!mode.value || r.monthly===(mode.value==='monthly')) && (!status.value || status.value===(isCommerce?r.payment:r.v.status))
      && (!association?.value || !!r.v.petId===(association.value==='with'))
      && (!draftFilterId || r.v.invoiceId===draftFilterId || r.doc?.id===draftFilterId)
      && petOk(r.v.petId) && (clientOk(r.v.clientId)||clientOk(r.payer?.id)) && matches(r.search,words));
    if(draftFilterId) notice(`Mostrando las consultas vinculadas al borrador compartido (${filtered.length}). Pulsa «Limpiar filtros» para ver todas.`);
    summary(filtered);
    results=card==='all'?filtered:filtered.filter(r=>r.kind===card);
    for(const b of ranges)b.setAttribute('aria-pressed',String(range===b.dataset.range));
    field('filter-note').hidden=!(from.value && to.value && from.value>to.value);
    const n=results.length,pages=Math.max(1,Math.ceil(n/size));page=Math.min(pages,Math.max(1,page));
    const start=(page-1)*size;
    list.innerHTML=results.slice(start,start+size).map(rowHtml).join('');
    $(prefix+'s-empty').hidden=!!n;
    field('pagination-count').textContent=n?`Mostrando ${start+1}–${Math.min(n,start+size)} de ${n}`:'Mostrando 0 de 0';
    field('page').textContent=`${page} / ${pages}`;
    field('next').disabled=page===pages;field('previous').disabled=page===1;
    selectionBar();
  }
  field('previous').onclick=()=>{page--;render();};field('next').onclick=()=>{page++;render();};
  const chosen=()=>[...selected].map(id=>lookup.get(id)).filter(Boolean);
  const documents=()=>chosen().filter(r=>r.kind==='issued').map(r=>r.doc);
  function selectionBar(){
    const count=results.filter(r=>selected.has(r.v.id)).length;
    all.checked=!!count && count===results.length;all.indeterminate=!!count && !all.checked;all.disabled=!results.length;
    $('select-label').textContent=`Seleccionar todo (${results.length})`;
    $('batch').hidden=!selected.size;
    const ready=chosen().filter(r=>r.kind==='pending').length;
    const files=new Set(documents().map(d=>d.id)).size;
    $('selected-count').textContent=`${selected.size} seleccionadas`+(count<selected.size?` · ${selected.size-count} fuera del filtro`:'');
    $('batch-issue').textContent=`Facturar (${ready})`;$('batch-issue').disabled=!ready;
    $('batch-download').textContent=`Descargar (${files})`;$('batch-download').disabled=!files;
  }
  all.onchange=()=>{selected.clear();if(all.checked)results.forEach(r=>selected.add(r.v.id));render();};
  $('clear-selection').onclick=()=>{selected.clear();render();};
  list.onchange=e=>{
    if(!e.target.matches('input[type=checkbox]'))return;
    const id=e.target.closest('article').dataset[datasetKey];
    if(e.target.checked)selected.add(id);else selected.delete(id);selectionBar();
  };
  list.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const r=lookup.get(b.closest('article').dataset[datasetKey]);
    if(isCommerce&&b.hasAttribute('data-sid'))return showEditorView(r.v);
    if(isCommerce&&b.hasAttribute('data-pay'))return drafts.checkout(r.doc,refresh);
    if(b.hasAttribute('data-issue'))requestIssue([r]);
    else showPdf([r.doc],b.hasAttribute('data-view'));
  };
  $('batch-download').onclick=()=>showPdf(documents());
  $('batch-issue').onclick=()=>requestIssue(chosen());

  const modal=$('monthly-dialog'), remember=$('remember-monthly');
  const sessionKey=drafts.keyFor;
  function requestIssue(requested){
    const ready=requested.filter(r=>r.kind==='pending');
    if(!ready.length)return;
    const warnings=new Map();
    for(const r of ready){
      if(!r.monthly || sessionStorage.getItem(sessionKey(r.payer.id))==='yes')continue;
      const group=warnings.get(r.payer.id)||{name:r.payer.name,count:0};group.count++;warnings.set(r.payer.id,group);
    }
    if(!warnings.size)return issue(ready);
    $('monthly-list').innerHTML=[...warnings.values()].map(g=>`<li><strong>${esc(g.name)}</strong> · ${g.count} ${isGrooming?(g.count===1?'servicio':'servicios'):isCommerce?(g.count===1?'venta':'ventas'):(g.count===1?'consulta':'consultas')}</li>`).join('');
    $('remember-label').textContent=`No volver a avisar para ${warnings.size===1?'este cliente':'estos clientes'} durante esta sesión.`;
    remember.checked=false;
    const ordinary=ready.filter(r=>!r.monthly);
    $('exclude-monthly').hidden=!ordinary.length;
    $('exclude-monthly').textContent=`Solo ordinarias (${ordinary.length})`;
    $('cancel-monthly').onclick=()=>modal.close();
    $('exclude-monthly').onclick=()=>{
      modal.close();
      if(issue(ordinary)){
        for(const r of ready)if(r.monthly)selected.delete(r.v.id);
        render();
      }
    };
    $('issue-monthly').onclick=()=>{
      modal.close();
      if(issue(ready) && remember.checked)for(const id of warnings.keys())sessionStorage.setItem(sessionKey(id),'yes');
    };
    modal.showModal();
  }
  function issue(ready){
    // Revalidar los vínculos y el importe antes de escribir, incluso tras dejar un diálogo abierto.
    try {
      const raw=localStorage.getItem(STORAGE_KEY), next=JSON.parse(raw);
      const fresh=new Map(billing.index(next).map(r=>[r.v.id,r]));
      const actual=ready.map(r=>fresh.get(r.v.id));
      const signature=r=>JSON.stringify([r.v.id,r.v.petId,r.v.clientId,r.date,r.payer?.id,r.monthly,r.doc?.id,r.items,r.doc?.paidAmount,r.doc?.items]);
      if(actual.some((r,i)=>r?.kind!=='pending'||signature(r)!==signature(ready[i]))){
        Object.assign(state,next);updateIndex();changeFilters();notice('Los datos han cambiado. Revisa la selección antes de facturar.');return false;
      }
      billing.emit(next,actual);
      if(raw!==localStorage.getItem(STORAGE_KEY))throw new Error('conflicto');
      localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
      Object.assign(state,next);updateIndex();
    } catch {notice('No se pudo guardar la facturación. Recarga la vista y revisa los datos.');return false;}
    if(card==='pending')for(const r of ready)selected.add(r.v.id);
    render();
    const doc=lookup.get(ready[0].v.id).doc;
    notice(ready.length===1?`Factura ${doc.id} emitida · ${drafts.summary(doc)}`:`${ready.length} facturas emitidas. Se han conservado los cobros.`);
    return true;
  }
  function refresh(){updateIndex();selected.clear();notice('');render();}
  render();
  return refresh;
}
