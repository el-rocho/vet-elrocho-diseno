// Se serializa en el runtime común. Una carga por navegador, sin reiniciar pruebas previas.
export function addInvoiceExamples(st, now = new Date()) {
  if (st._billingExamplesV1) return false;
  const exampleSet = 'billing-v1', docs = [], visits = [];
  const clients = new Set(st.clients.map(c => c.id));
  const pets = new Map(st.pets.filter(p => clients.has(p.clientId)).map(p => [p.id,p]));
  const existing = new Set([...st.invoices, ...st.visits].map(r => r.id));
  const two = n => String(n).padStart(2,'0');
  const date = (delta, month = 0, day = now.getDate()) => {
    const d = new Date(now.getFullYear(), now.getMonth()+month, day+delta, 12);
    return [d.getFullYear(), two(d.getMonth()+1), two(d.getDate())].join('-');
  };
  const line = (desc,unitPrice,qty=1,iva=21) => ({desc,unitPrice,qty,iva});
  const total = lines => Math.round(lines.reduce((sum,l) => sum+l.qty*l.unitPrice,0)*100)/100;
  function record(doc, rows = []) {
    if (existing.has(doc.id) || rows.some(v => existing.has(v.id))) return;
    doc.exampleSet = exampleSet;
    doc.isDraft = doc.status === 'Borrador';
    if (!doc.isDraft && typeof snapshotInvoiceIrpf === 'function') {
      snapshotInvoiceIrpf(doc, st);
    }
    const amount = typeof calcInvoiceBreakdown === 'function'
      ? calcInvoiceBreakdown(doc.items, doc, st).payableTotal
      : total(doc.items);
    doc.paidAmount = doc.status === 'Pagada' ? amount : doc.status === 'Parcial' ? Math.round(amount*50)/100 : 0;
    if (!doc.paidAmount) doc.method = '—';
    docs.push(doc); visits.push(...rows);
  }
  function visit(id, pet, payerClientId, operationDate, time, type, lines, invoiceId, status) {
    return {exampleSet,id,petId:pet.id,clientId:pet.clientId,payerClientId,date:operationDate,time,type,
      vet:'Dra. Elena Pastor',status:'Finalizada',reason:lines[0].desc,followupId:null,appointmentId:null,
      tests:[],prescriptions:[],concepts:lines.map((l,i)=>({id:id+'-'+i,kind:l.iva===10?'Medicamento':'Servicio',
        name:l.desc,qty:l.qty,unitPrice:l.unitPrice,iva:l.iva})),invoiceId,billingStatus:status,total:total(lines)};
  }
  // Días desde la primera apertura, hora, mascota, motivo, estado de cobro y líneas con PVP.
  const cases = [
    [-43,'09:30',3,'Traumatología','Pagada','Tarjeta',[line('Radiografía de cadera',53),line('Consulta traumatológica',42)]],
    [-36,'12:30',8,'Oftalmología','Pagada','Efectivo',[line('Exploración ocular',36),line('Colirio veterinario',12.4,1,10)]],
    [-30,'17:00',4,'Medicina preventiva','Anulada',null,[line('Vacunación felina',39)]],
    [-23,'10:10',9,'Dermatología','Parcial','Tarjeta',[line('Estudio de dermatitis',47),line('Citología cutánea',29)]],
    [-18,'13:00',4,'Odontología','Pagada','Bizum',[line('Revisión dental felina',39.5)]],
    [-14,'11:45',12,'Hospitalización','Pendiente',null,[line('Estancia hospitalaria',58,2),line('Fluidoterapia',32)]],
    [-10,'16:00',10,'Cirugía','Pagada','Transferencia',[line('Esterilización felina',110),line('Analgesia posoperatoria',13.2,1,10)]],
    [-8,'10:00',2,'Diagnóstico por imagen','Parcial','Efectivo',[line('Ecografía abdominal',68),line('Perfil renal',44)]],
    [-7,'11:20',11,'Peluquería','Pagada','Tarjeta',[line('Baño, corte y cepillado',34.9)]],
    [-6,'12:45',10,'Odontología','Pendiente',null,[line('Limpieza dental',98),line('Analítica preanestésica',54)]],
    [-5,'19:15',3,'Urgencias','Pagada','Tarjeta',[line('Atención de urgencia',72),line('Sutura de herida',45)]],
    [-4,'18:00',4,'Revisión','Anulada',null,[line('Control de peso',18)]],
    [-3,'09:40',9,'Cardiología','Pendiente',null,[line('Ecocardiografía',115)]],
    [-2,'11:00',12,'Vacunación','Pagada','Bizum',[line('Vacuna antirrábica',32),line('Antiparasitario',8.5,2,10)]],
    [-1,'10:15',8,'Hospitalización','Parcial','Tarjeta',[line('Estancia en jaula de oxígeno',79,2),line('Monitorización',30)]],
    [-1,'17:40',2,'Consulta general','Pagada','Tarjeta',[line('Exploración por pérdida de apetito',38)]],
    [0,'09:00',2,'Laboratorio','Pendiente',null,[line('Hemograma y bioquímica',62)]],
    [0,'09:30',11,'Revisión','Pagada','Efectivo',[line('Cura y retirada de puntos',24)]],
    [-2,'13:15',5,'Identificación','Borrador',null,[line('Implantación de microchip',38)]],
    [-1,'16:30',4,'Odontología','Borrador',null,[line('Revisión de incisivos',36)]],
    [0,'10:00',6,'Laboratorio','Borrador',null,[line('Prueba de inmunodeficiencia felina',29)]],
    [0,'10:20',7,'Vacunación','Borrador',null,[line('Vacunación polivalente',43)]],
    [0,'11:00',9,'Medicina interna','Borrador',null,[line('Control de glucemia',26),line('Insulina veterinaria',19.8,1,10)]],
    [0,'11:45',10,'Consulta general','Borrador',null,[line('Exploración por otitis',38),line('Citología ótica',24)]]
  ];
  cases.forEach(([offset,time,num,type,status,method,items],i)=>{
    const pet=pets.get('pet'+num); if(!pet)return;
    const draft=status==='Borrador', id=(draft?'B':'F')+'-DEMO-'+two(i+1);
    const activityId=type==='Peluquería'?'grooming':'vet';
    const operationDate=date(offset), payer=pet.clientId;
    const v=visit('V-DEMO-'+two(i+1),pet,payer,operationDate,time,type,items,id,status);
    record({id,activityId,documentType:draft?'Borrador':'Ordinaria',visitId:v.id,date:operationDate,operationDate,
      origin:type+' · '+v.id,ownerClientId:pet.clientId,payerClientId:payer,petId:pet.id,
      petLabel:pet.name+' ('+pet.species+')',status,method,items},[v]);
  });
  // Dos meses naturales ya cerrados. Cada línea conserva su paciente y fecha real de operación.
  for(const n of [1,2]) {
    const id='REC-DEMO-'+two(n),payer='cli-shelter',status=n===1?'Pagada':'Pendiente';
    const animals=[5,6,7].map(i=>pets.get('pet'+i));
    if(animals.some(p=>p?.clientId!==payer))continue;
    const rows=[],items=[];
    animals.forEach((p,i)=>{
      const op=date(0,n-3,[3,12,22][i]);
      const item=[line('Control posoperatorio',24),line('Desparasitación',12,2,10),line('Exploración general',38)][i];
      const v=visit('V-DEMO-REC-'+n+'-'+i,p,payer,op,'12:00','Medicina preventiva',[item],id,status);
      rows.push(v);items.push({...item,visitId:v.id,operationDate:op,desc:op.split('-').reverse().join('/')+' · '+p.name+' · '+item.desc});
    });
    record({id,activityId:'vet',documentType:'Recapitulativa',date:date(0,n-2,0),origin:'Recapitulativa mensual · '+rows[0].date.slice(0,7),
      ownerClientId:payer,payerClientId:payer,petId:null,petLabel:animals.map(p=>p.name).join(', '),status,method:'Transferencia',items},rows);
  }
  for(const n of [1,2]){
    record({id:'FS-DEMO-'+two(n),activityId:'shop',documentType:'Simplificada',date:date(n-3),origin:'Simplificada · Venta de mostrador',
      ownerClientId:'walkin',payerClientId:'walkin',petId:null,petLabel:'Mostrador',status:'Pagada',method:n===1?'Tarjeta':'Efectivo',
      items:n===1?[line('Champú dermatológico',21.8)]:[line('Cepillo de pelo corto',9.8),line('Juguete de caucho',7.4,2)]});
    const original=docs.find(d=>d.id==='F-DEMO-'+two(n)); if(!original)continue;
    record({id:'R-DEMO-'+two(n),activityId:original.activityId||'vet',documentType:'Rectificativa',corrects:original.id,rectificationReason:'Ajuste de tarifa aplicada',date:date(n-7),operationDate:original.operationDate,
      origin:'Rectificativa · '+original.id,ownerClientId:original.ownerClientId,payerClientId:original.payerClientId,petId:original.petId,
      petLabel:original.petLabel,status:n===1?'Pagada':'Pendiente',method:'Tarjeta',
      items:[line('Diferencia de tarifa · '+original.items[0].desc,n===1?8:4.5)]});
  }
  docs.sort((a,b)=>b.date.localeCompare(a.date)||Number(b.isDraft)-Number(a.isDraft));
  st.invoices.unshift(...docs);st.visits.push(...visits);st._billingExamplesV1=true;
  return true;
}
