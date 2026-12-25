// Shared canonical seed and runtime helpers for Configuración -> Avisos (Email, WhatsApp, Telegram, Reglas, Plantillas, Registro e Internos)

export const NOTIFICATION_SETTINGS_SEED = {
  channels: {
    email: {
      enabled: true,
      mode: "smtp", // 'smtp' | 'api'
      smtpHost: "smtp.vetelrocho.es",
      smtpPort: 587,
      smtpSecurity: "starttls", // 'starttls' | 'ssl' | 'none'
      smtpUser: "avisos@vetelrocho.es",
      smtpPassConfigured: true,
      apiProvider: "brevo", // 'brevo' | 'mailgun' | 'resend' | 'ses'
      apiEndpoint: "https://api.brevo.com/v3/smtp/email",
      apiKeyConfigured: false,
      fromName: "Clínica veterinaria El Rocho",
      fromEmail: "avisos@vetelrocho.es",
      replyTo: "recepcion@vetelrocho.es",
      bcc: "",
      signature: "Clínica veterinaria El Rocho · Av. de la Veterinaria 14, 28009 Madrid · Tel. 910 482 310",
      legalFooter: "Recibes este aviso en el marco de la relación asistencial con Clínica veterinaria El Rocho (RGPD UE 2016/679). Puedes modificar tus preferencias o revocar consentimientos en recepción o respondiendo a este correo.",
      lastTest: { ok: true, at: "16/12/2026 09:15", summary: "SMTP STARTTLS verificado (250 OK)" },
    },
    whatsapp: {
      enabled: true,
      mode: "api", // 'api' | 'assisted'
      senderPhone: "600 911 240",
      phoneNumberId: "108472910458210",
      wabaId: "219403812756401",
      accessTokenConfigured: true,
      webhookUrl: "https://api.vetelrocho.es/webhooks/whatsapp",
      webhookVerifyTokenConfigured: true,
      allowInteractiveReplies: true,
      lastTest: { ok: true, at: "17/12/2026 08:30", summary: "Cloud API conectada · Plantillas sincronizadas" },
    },
    telegram: {
      enabled: true,
      botUsername: "VetElRochoBot",
      botDisplayName: "Clínica El Rocho · Avisos",
      botTokenConfigured: true,
      updateMode: "webhook", // 'webhook' | 'polling'
      webhookUrl: "https://api.vetelrocho.es/webhooks/telegram",
      welcomeMessage: "¡Hola! Tu ficha en Clínica veterinaria El Rocho ha quedado vinculada. A partir de ahora recibirás aquí tus recordatorios de citas y salud preventiva.",
      allowInteractiveButtons: true,
      linkExpiryMinutes: 30,
      lastTest: { ok: true, at: "16/12/2026 18:10", summary: "Bot @VetElRochoBot operativo (getMe OK)" },
    },
  },
  policy: {
    masterPaused: false,
    testMode: false,
    channelOrder: ["whatsapp", "telegram", "email"],
    enableFallback: true,
    quietHoursEnabled: true,
    allowedStart: "09:00",
    allowedEnd: "20:30",
    skipSundays: true,
    skipHolidays: true,
    maxRetries: 2,
    retryIntervalMin: 30,
    cancelPendingOnReschedule: true,
    minNoticeMinutes: 60,
    notifyBellOnFailure: true,
    notifyBellOnClientReply: true,
  },
  rules: [
    {
      id: "rule-apt-confirm",
      group: "agenda",
      name: "Confirmación al crear cita",
      description: "Envía un resumen inmediato con fecha, hora y profesional al registrar una cita nueva.",
      active: false,
      timingMode: "immediate",
      offsetValue: 0,
      offsetUnit: "hours",
      channel: "client",
      templateId: "tpl-apt-confirm",
      consentKind: "care",
      interactive: false,
    },
    {
      id: "rule-apt-rem1",
      group: "agenda",
      name: "Recordatorio previo de cita",
      description: "Aviso principal antes de la cita programada con botones rápidos para confirmar o pedir cambio.",
      active: true,
      timingMode: "before",
      offsetValue: 24,
      offsetUnit: "hours",
      channel: "client",
      templateId: "tpl-apt-rem1",
      consentKind: "care",
      interactive: true,
    },
    {
      id: "rule-apt-rem2",
      group: "agenda",
      name: "Segundo recordatorio corto",
      description: "Recordatorio breve el mismo día de la visita para reducir ausencias de última hora.",
      active: false,
      timingMode: "before",
      offsetValue: 2,
      offsetUnit: "hours",
      channel: "client",
      templateId: "tpl-apt-rem2",
      consentKind: "care",
      interactive: false,
    },
    {
      id: "rule-apt-change",
      group: "agenda",
      name: "Aviso de cambio o cancelación de cita",
      description: "Notifica automáticamente cuando recepción modifica la hora o anula una cita confirmada.",
      active: true,
      timingMode: "immediate",
      offsetValue: 0,
      offsetUnit: "hours",
      channel: "client",
      templateId: "tpl-apt-change",
      consentKind: "care",
      interactive: false,
    },
    {
      id: "rule-groom-ready",
      group: "agenda",
      activityId: "grooming",
      name: "Peluquería: mascota lista para recoger",
      description: "Envío rápido en un clic desde Peluquería cuando finaliza la sesión de baño o corte.",
      active: true,
      timingMode: "manual",
      offsetValue: 0,
      offsetUnit: "hours",
      channel: "client",
      templateId: "tpl-groom-ready",
      consentKind: "care",
      interactive: false,
    },
    {
      id: "rule-vaccine",
      group: "preventive",
      name: "Recordatorio de vacunación y desparasitación",
      description: "Avisa antes de la próxima dosis prevista en el calendario preventivo de cada mascota.",
      active: true,
      timingMode: "before",
      offsetValue: 15,
      offsetUnit: "days",
      channel: "client",
      templateId: "tpl-vaccine",
      consentKind: "care",
      interactive: false,
    },
    {
      id: "rule-followup",
      group: "preventive",
      name: "Revisión y seguimiento clínico",
      description: "Recordatorio asociado a revisiones abiertas en Agenda → Seguimientos.",
      active: true,
      timingMode: "before",
      offsetValue: 2,
      offsetUnit: "days",
      channel: "client",
      templateId: "tpl-followup",
      consentKind: "care",
      interactive: false,
    },
    {
      id: "rule-surgery",
      group: "preventive",
      name: "Instrucciones preoperatorias (ayuno)",
      description: "Envía pautas de ayuno de alimento y agua a las citas de tipo Cirugía programada.",
      active: true,
      timingMode: "before",
      offsetValue: 18,
      offsetUnit: "hours",
      channel: "client",
      templateId: "tpl-surgery",
      consentKind: "care",
      interactive: false,
      visitTypeFilter: "Cirugía programada",
    },
    {
      id: "rule-docs",
      group: "admin",
      name: "Envío de facturas y presupuestos PDF",
      description: "Remite documentos emitidos en PDF al correo electrónico autorizado del cliente.",
      active: true,
      timingMode: "manual",
      offsetValue: 0,
      offsetUnit: "hours",
      channel: "email",
      templateId: "tpl-docs",
      consentKind: "docs",
      interactive: false,
    },
    {
      id: "rule-debt",
      group: "admin",
      name: "Recordatorio de saldo pendiente",
      description: "Aviso cortés cuando existe un importe pendiente de cobro tras el plazo configurado.",
      active: false,
      timingMode: "after",
      offsetValue: 15,
      offsetUnit: "days",
      channel: "email",
      templateId: "tpl-debt",
      consentKind: "docs",
      interactive: false,
    },
    {
      id: "rule-birthday",
      group: "admin",
      name: "Cumpleaños de mascota y campañas preventivas",
      description: "Solo se envía a clientes con consentimiento comercial expreso activado en su ficha.",
      active: false,
      timingMode: "on_date",
      offsetValue: 0,
      offsetUnit: "days",
      channel: "client",
      templateId: "tpl-birthday",
      consentKind: "marketing",
      interactive: false,
    },
  ],
  templates: [
    {
      id: "tpl-apt-confirm",
      name: "Confirmación de nueva cita",
      eventLabel: "Agenda · Nueva cita",
      category: "care",
      emailSubject: "Cita registrada para {mascota_nombre} · {cita_fecha} {cita_hora}",
      emailBody: "Hola {cliente_nombre},\n\nTe confirmamos que hemos registrado la cita para {mascota_nombre} ({mascota_especie}):\n- Fecha y hora: {cita_fecha} a las {cita_hora}\n- Motivo: {cita_motivo}\n- Profesional: {veterinario}\n\nSi necesitas modificarla, llámanos al {clinica_telefono}.\n\nUn saludo,\n{clinica_nombre}",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, hemos registrado la cita de {mascota_nombre} el {cita_fecha} a las {cita_hora} ({cita_motivo}) con {veterinario}. Te esperamos en {clinica_nombre}.",
      whatsappMetaName: "vet_cita_confirmacion",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: [],
      telegramText: "Hola {cliente_nombre}, cita registrada para *{mascota_nombre}* el *{cita_fecha} a las {cita_hora}* ({cita_motivo}) con {veterinario}.",
      telegramButtons: [],
    },
    {
      id: "tpl-apt-rem1",
      name: "Recordatorio previo de cita (24 h)",
      eventLabel: "Agenda · Recordatorio 1",
      category: "care",
      emailSubject: "Recordatorio de cita: {mascota_nombre} · {cita_fecha} a las {cita_hora}",
      emailBody: "Hola {cliente_nombre},\n\nTe recordamos la próxima cita de {mascota_nombre} en {clinica_nombre}:\n- Día: {cita_fecha}\n- Hora: {cita_hora}\n- Motivo: {cita_motivo}\n- Profesional: {veterinario}\n- Dirección: {clinica_direccion}\n\nSi no puedes acudir, avísanos cuanto antes en el {clinica_telefono} para reasignar el hueco.\n\n¡Te esperamos!",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, te recordamos la cita de {mascota_nombre} en {clinica_nombre} el {cita_fecha} a las {cita_hora} ({cita_motivo}). ¿Nos confirmas asistencia?",
      whatsappMetaName: "vet_cita_recordatorio_24h",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: ["Confirmar cita", "Solicitar cambio"],
      telegramText: "Recordatorio de cita en {clinica_nombre}\n\nPaciente: *{mascota_nombre}*\nFecha: *{cita_fecha} · {cita_hora}*\nMotivo: {cita_motivo}\nProfesional: {veterinario}",
      telegramButtons: ["Confirmar cita", "Solicitar cambio"],
    },
    {
      id: "tpl-apt-rem2",
      name: "Recordatorio corto del mismo día",
      eventLabel: "Agenda · Recordatorio 2",
      category: "care",
      emailSubject: "Hoy tienes cita con {mascota_nombre} a las {cita_hora}",
      emailBody: "Hola {cliente_nombre},\n\nTe recordamos que hoy {cita_fecha} a las {cita_hora} te esperamos con {mascota_nombre} en {clinica_nombre} ({clinica_direccion}).\n\nTeléfono de recepción: {clinica_telefono}.",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, te recordamos que hoy a las {cita_hora} tienes cita con {mascota_nombre} en {clinica_nombre}. ¡Hasta ahora!",
      whatsappMetaName: "vet_cita_mismo_dia",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: [],
      telegramText: "Hoy a las *{cita_hora}* te esperamos con *{mascota_nombre}* en {clinica_nombre}.",
      telegramButtons: [],
    },
    {
      id: "tpl-apt-change",
      name: "Cambio o cancelación de cita",
      eventLabel: "Agenda · Modificación",
      category: "care",
      emailSubject: "Actualización de la cita de {mascota_nombre} ({cita_fecha})",
      emailBody: "Hola {cliente_nombre},\n\nHemos actualizado la cita de {mascota_nombre} en {clinica_nombre}:\n- Nueva fecha / estado: {cita_fecha} · {cita_hora}\n- Motivo: {cita_motivo}\n\nPara cualquier ajuste, llámanos al {clinica_telefono}.",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, hemos actualizado la cita de {mascota_nombre}: {cita_fecha} a las {cita_hora} ({cita_motivo}). Si necesitas otro horario, escríbenos o llama al {clinica_telefono}.",
      whatsappMetaName: "vet_cita_actualizada",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: [],
      telegramText: "Actualización de cita para *{mascota_nombre}*: {cita_fecha} a las {cita_hora} ({cita_motivo}). Tel. {clinica_telefono}.",
      telegramButtons: [],
    },
    {
      id: "tpl-groom-ready",
      name: "Mascota lista en Peluquería",
      eventLabel: "Peluquería · Recogida",
      category: "care",
      emailSubject: "{mascota_nombre} ya está listo para recoger en {clinica_nombre}",
      emailBody: "Hola {cliente_nombre},\n\n{mascota_nombre} ya ha terminado su sesión de peluquería y está listo para que pases a recogerlo por {clinica_nombre} ({clinica_direccion}).\n\n¡Te esperamos!",
      includeSignature: true,
      includeLegalFooter: false,
      whatsappText: "¡Hola {cliente_nombre}! {mascota_nombre} ya ha terminado en peluquería y está guapísimo y listo para recoger en {clinica_nombre}.",
      whatsappMetaName: "vet_peluqueria_lista",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: [],
      telegramText: "¡Hola {cliente_nombre}! *{mascota_nombre}* ya ha terminado su sesión de peluquería y está listo para recoger en {clinica_nombre}.",
      telegramButtons: [],
    },
    {
      id: "tpl-vaccine",
      name: "Vacunación / desparasitación próxima",
      eventLabel: "Preventivo · Vacunas",
      category: "care",
      emailSubject: "Próxima dosis preventiva de {mascota_nombre}: {vacuna_nombre}",
      emailBody: "Hola {cliente_nombre},\n\nSegún el historial preventivo de {mascota_nombre}, se acerca la fecha recomendada para {vacuna_nombre} (prevista para el {vacuna_fecha}).\n\nPuedes pedir cita llamando al {clinica_telefono} o respondiendo a este correo.\n\nUn saludo,\n{clinica_nombre}",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, se acerca la fecha recomendada de {vacuna_nombre} para {mascota_nombre} ({vacuna_fecha}). Llámanos al {clinica_telefono} o respóndenos para reservar cita.",
      whatsappMetaName: "vet_recordatorio_vacuna",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: ["Pedir cita"],
      telegramText: "Salud preventiva para *{mascota_nombre}*: próxima dosis de *{vacuna_nombre}* recomendada para el *{vacuna_fecha}*. Tel. {clinica_telefono}.",
      telegramButtons: ["Solicitar cita"],
    },
    {
      id: "tpl-followup",
      name: "Recordatorio de revisión clínica",
      eventLabel: "Preventivo · Seguimiento",
      category: "care",
      emailSubject: "Revisión de seguimiento recomendada para {mascota_nombre}",
      emailBody: "Hola {cliente_nombre},\n\nDesde {clinica_nombre} te recordamos que conviene programar la revisión de seguimiento de {mascota_nombre} ({cita_motivo}) con {veterinario}.\n\nLlámanos al {clinica_telefono} para buscar el mejor horario.",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, te recordamos la revisión de seguimiento de {mascota_nombre} ({cita_motivo}). Llámanos al {clinica_telefono} si aún no tienes hora asignada.",
      whatsappMetaName: "vet_revision_seguimiento",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Pendiente",
      whatsappButtons: [],
      telegramText: "Recordatorio de revisión para *{mascota_nombre}* ({cita_motivo}). Puedes agendar hora en el {clinica_telefono}.",
      telegramButtons: [],
    },
    {
      id: "tpl-surgery",
      name: "Instrucciones de ayuno preoperatorio",
      eventLabel: "Clínica · Cirugía",
      category: "care",
      emailSubject: "Importante: preparación y ayuno para la cirugía de {mascota_nombre}",
      emailBody: "Hola {cliente_nombre},\n\nMañana {cita_fecha} a las {cita_hora} está programada la intervención de {mascota_nombre} en {clinica_nombre}.\n\nIndicaciones importantes:\n1. Retirar el alimento sólido 12 horas antes de la cita.\n2. Retirar el agua 2 horas antes de acudir a la clínica.\n3. Traer cartilla sanitaria y medicación habitual si toma alguna.\n\nAnte cualquier duda, llámanos al {clinica_telefono}.",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, mañana {cita_fecha} a las {cita_hora} es la cirugía de {mascota_nombre}. Recuerda: ayuno de comida 12 h antes y retirar el agua 2 h antes. Dudas: {clinica_telefono}.",
      whatsappMetaName: "vet_ayuno_cirugia",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: ["Entendido"],
      telegramText: "Preparación cirugía de *{mascota_nombre}* ({cita_fecha} · {cita_hora}):\n• Retirar alimento 12 h antes\n• Retirar agua 2 h antes\nDudas: {clinica_telefono}.",
      telegramButtons: ["Entendido"],
    },
    {
      id: "tpl-docs",
      name: "Envío de factura o presupuesto PDF",
      eventLabel: "Administración · Documentos",
      category: "docs",
      emailSubject: "Documento {documento_numero} · {clinica_nombre}",
      emailBody: "Hola {cliente_nombre},\n\nTe adjuntamos el documento {documento_numero} correspondiente a los servicios prestados en {clinica_nombre}.\n\nPara cualquier consulta administrativa puedes responder a este correo o llamar al {clinica_telefono}.",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, hemos enviado a tu correo el documento {documento_numero} de {clinica_nombre}. Si necesitas copia adicional, avísanos.",
      whatsappMetaName: "vet_documento_disponible",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Aprobada",
      whatsappButtons: [],
      telegramText: "Hola {cliente_nombre}, tienes disponible el documento *{documento_numero}* de {clinica_nombre} en tu correo.",
      telegramButtons: [],
    },
    {
      id: "tpl-debt",
      name: "Recordatorio de saldo pendiente",
      eventLabel: "Administración · Cobros",
      category: "docs",
      emailSubject: "Recordatorio de saldo pendiente · {clinica_nombre}",
      emailBody: "Hola {cliente_nombre},\n\nTe recordamos de forma informativa que consta un saldo pendiente de {importe_pendiente} asociado a {documento_numero} en {clinica_nombre}.\n\nSi ya realizaste el abono, por favor ignora este mensaje o envíanos el justificante a este correo.",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "Hola {cliente_nombre}, te recordamos que figura un saldo pendiente de {importe_pendiente} ({documento_numero}) en {clinica_nombre}. Si ya lo abonaste, disculpa las molestias.",
      whatsappMetaName: "vet_saldo_pendiente",
      whatsappMetaCategory: "UTILITY",
      whatsappMetaStatus: "Pendiente",
      whatsappButtons: [],
      telegramText: "Recordatorio administrativo de {clinica_nombre}: consta un saldo pendiente de *{importe_pendiente}* ({documento_numero}).",
      telegramButtons: [],
    },
    {
      id: "tpl-birthday",
      name: "Felicitación y campañas comerciales",
      eventLabel: "Fidelización · Comercial",
      category: "marketing",
      emailSubject: "¡Feliz cumpleaños, {mascota_nombre}! · {clinica_nombre}",
      emailBody: "Hola {cliente_nombre},\n\nTodo el equipo de {clinica_nombre} le desea un día muy feliz a {mascota_nombre}.\n\nRecuerda que puedes consultar nuestras campañas preventivas de temporada llamando al {clinica_telefono}.",
      includeSignature: true,
      includeLegalFooter: true,
      whatsappText: "¡Felicidades a {mascota_nombre} de parte de todo el equipo de {clinica_nombre}! Gracias por confiar en nosotros.",
      whatsappMetaName: "vet_felicitacion_cumple",
      whatsappMetaCategory: "MARKETING",
      whatsappMetaStatus: "Pendiente",
      whatsappButtons: [],
      telegramText: "¡Todo el equipo de {clinica_nombre} le desea un feliz día a *{mascota_nombre}*!",
      telegramButtons: [],
    },
  ],
  internalBell: {
    retentionDays: 30,
    soundEnabled: false,
    desktopToast: true,
    events: [
      { id: "bell-patient-arrived", group: "Agenda y clínica", label: "Paciente en sala de espera o en consulta", enabled: true, roles: ["Veterinario", "Auxiliar veterinario", "Peluquero"] },
      { id: "bell-client-reply", group: "Agenda y clínica", label: "Confirmación o cancelación de cita por cliente", enabled: true, roles: ["Administrador", "Administrativo", "Recepción"] },
      { id: "bell-task-assigned", group: "Agenda y clínica", label: "Nueva tarea asignada o tarea urgente vencida", enabled: true, roles: ["Todos"] },
      { id: "bell-followup-due", group: "Agenda y clínica", label: "Seguimiento clínico vencido sin contactar", enabled: true, roles: ["Veterinario", "Administrativo", "Recepción"], thresholdValue: 2, thresholdUnit: "días" },
      { id: "bell-hosp-pauta", group: "Agenda y clínica", label: "Pauta de hospitalización próxima o retrasada", enabled: true, roles: ["Veterinario", "Auxiliar veterinario"], thresholdValue: 15, thresholdUnit: "min" },
      { id: "bell-lab-result", group: "Agenda y clínica", label: "Resultado analítico disponible", enabled: true, roles: ["Veterinario"] },
      { id: "bell-send-failed", group: "Comunicaciones", label: "Fallo en el envío de un aviso a cliente", enabled: true, roles: ["Administrador", "Administrativo", "Recepción"] },
      { id: "bell-stock-low", group: "Almacén y normativa", label: "Stock de medicamento o producto bajo mínimo", enabled: true, roles: ["Administrador", "Auxiliar veterinario", "Administrativo"] },
      { id: "bell-stock-expiry", group: "Almacén y normativa", label: "Lotes próximos a caducar", enabled: true, roles: ["Administrador", "Veterinario", "Auxiliar veterinario"], thresholdValue: 30, thresholdUnit: "días" },
      { id: "bell-presvet-due", group: "Almacén y normativa", label: "Recetas de antibióticos pendientes de PRESVET", enabled: true, roles: ["Administrador", "Veterinario"], thresholdValue: 5, thresholdUnit: "días antes del plazo" },
      { id: "bell-cash-pending", group: "Almacén y normativa", label: "Caja abierta de jornada anterior o movimientos pendientes de incorporar", enabled: true, roles: ["Administrador", "Administrativo", "Recepción"] },
    ],
  },
};

export const NOTIFICATION_LOG_SEED = [
  {
    id: "AV-2026-0412",
    dateIso: "2026-12-17",
    time: "12:05",
    channel: "telegram",
    channelMode: "api",
    type: "Cita",
    ruleId: "rule-apt-rem1",
    clientId: "cli3",
    clientName: "Elena Navarro",
    petId: "pet4",
    petName: "Nala",
    destination: "@elena_navarro",
    status: "Confirmado",
    subject: "",
    body: "Recordatorio de cita en Clínica veterinaria El Rocho\n\nPaciente: Nala\nFecha: 17/12/2026 · 12:30\nMotivo: Revisión general felina\nProfesional: Dra. Elena Pastor",
    originType: "appointment",
    originId: "C-2026-1146",
    originUrl: "../cita/Cita.html?appointmentId=C-2026-1146",
    replyText: "Botón pulsado: Confirmar cita",
    errorDetail: "",
    timeline: [
      { at: "16/12/2026 12:30", label: "Programado por regla 24 h antes" },
      { at: "16/12/2026 12:31", label: "Enviado vía Telegram Bot API" },
      { at: "16/12/2026 12:31", label: "Entregado al dispositivo" },
      { at: "17/12/2026 12:05", label: "Cliente confirmó asistencia desde botón inline" },
    ],
  },
  {
    id: "AV-2026-0411",
    dateIso: "2026-12-17",
    time: "10:42",
    channel: "whatsapp",
    channelMode: "api",
    type: "Cita",
    ruleId: "rule-apt-rem1",
    clientId: "cli6",
    clientName: "Sofía Ortega",
    petId: "pet7",
    petName: "Coco",
    destination: "633 774 510",
    status: "Fallido",
    subject: "",
    body: "Hola Sofía Ortega, te recordamos la cita de Coco en Clínica veterinaria El Rocho el 18/12/2026 a las 11:00 (Valoración limpieza dental). ¿Nos confirmas asistencia?",
    originType: "appointment",
    originId: "C-2026-1147",
    originUrl: "../cita/Cita.html?appointmentId=C-2026-1147",
    replyText: "",
    errorDetail: "Error Meta 131026: el número receptor no tiene cuenta activa de WhatsApp o bloqueó mensajes empresariales. Disponible reenvío por Correo electrónico.",
    timeline: [
      { at: "17/12/2026 10:40", label: "Encolado por regla Recordatorio previo 24 h" },
      { at: "17/12/2026 10:41", label: "Intento 1 fallido (Meta API 131026)" },
      { at: "17/12/2026 10:42", label: "Marcado como Fallido · Aviso interno enviado a campana" },
    ],
  },
  {
    id: "AV-2026-0410",
    dateIso: "2026-12-17",
    time: "09:15",
    channel: "whatsapp",
    channelMode: "api",
    type: "Cirugía",
    ruleId: "rule-surgery",
    clientId: "cli5",
    clientName: "Patricia Morales",
    petId: "pet6",
    petName: "Simba",
    destination: "689 441 720",
    status: "Programado",
    subject: "",
    body: "Hola Patricia Morales, mañana 18/12/2026 a las 09:30 es la cirugía de Simba. Recuerda: ayuno de comida 12 h antes y retirar el agua 2 h antes. Dudas: 910 482 310.",
    originType: "appointment",
    originId: "C-2026-1149",
    originUrl: "../cita/Cita.html?appointmentId=C-2026-1149",
    replyText: "",
    errorDetail: "",
    timeline: [
      { at: "17/12/2026 09:15", label: "Programado para envío hoy a las 15:30 (18 h antes)" },
    ],
  },
  {
    id: "AV-2026-0409",
    dateIso: "2026-12-16",
    time: "18:20",
    channel: "whatsapp",
    channelMode: "api",
    type: "Cita",
    ruleId: "rule-apt-rem1",
    clientId: "cli1",
    clientName: "Carlos Mendoza",
    petId: "pet2",
    petName: "Kira",
    destination: "612 340 891",
    status: "Leído",
    subject: "",
    body: "Hola Carlos Mendoza, te recordamos la cita de Kira en Clínica veterinaria El Rocho el 17/12/2026 a las 10:00 (Consulta traumatología). ¿Nos confirmas asistencia?",
    originType: "appointment",
    originId: "C-2026-1142",
    originUrl: "../cita/Cita.html?appointmentId=C-2026-1142",
    replyText: "",
    errorDetail: "",
    timeline: [
      { at: "16/12/2026 10:00", label: "Enviado vía WhatsApp Business API (plantilla vet_cita_recordatorio_24h)" },
      { at: "16/12/2026 10:01", label: "Entregado" },
      { at: "16/12/2026 18:20", label: "Leído por el cliente" },
    ],
  },
  {
    id: "AV-2026-0408",
    dateIso: "2026-12-16",
    time: "17:05",
    channel: "email",
    channelMode: "smtp",
    type: "Factura / Presupuesto",
    ruleId: "rule-docs",
    clientId: "cli-shelter",
    clientName: "Protectora Huellas del Sur",
    petId: "",
    petName: "Lote mensual",
    destination: "veterinaria@huellasdelsur.org",
    status: "Entregado",
    subject: "Documento RECV2026-0011 · Clínica veterinaria El Rocho",
    body: "Hola Protectora Huellas del Sur,\n\nTe adjuntamos el documento RECV2026-0011 correspondiente a los servicios prestados en Clínica veterinaria El Rocho.",
    originType: "billing",
    originId: "RECV2026-0011",
    originUrl: "../facturacion/Facturacion.html?clientId=cli-shelter",
    replyText: "",
    errorDetail: "",
    timeline: [
      { at: "16/12/2026 17:04", label: "Enviado vía SMTP (smtp.vetelrocho.es · PDF adjunto)" },
      { at: "16/12/2026 17:05", label: "Aceptado por servidor de destino (250 2.0.0 OK)" },
    ],
  },
  {
    id: "AV-2026-0407",
    dateIso: "2026-12-16",
    time: "13:18",
    channel: "whatsapp",
    channelMode: "assisted",
    type: "Peluquería",
    ruleId: "rule-groom-ready",
    clientId: "cli7",
    clientName: "Roberto Díaz",
    petId: "pet8",
    petName: "Bruno",
    destination: "622 908 112",
    status: "Enviado",
    subject: "",
    body: "¡Hola Roberto Díaz! Bruno ya ha terminado en peluquería y está guapísimo y listo para recoger en Clínica veterinaria El Rocho.",
    originType: "grooming",
    originId: "",
    originUrl: "../peluqueria/Peluqueria.html",
    replyText: "",
    errorDetail: "",
    timeline: [
      { at: "16/12/2026 13:18", label: "Enviado en modo asistido (WhatsApp Web) por Paula Serrano" },
    ],
  },
  {
    id: "AV-2026-0406",
    dateIso: "2026-12-15",
    time: "16:30",
    channel: "email",
    channelMode: "smtp",
    type: "Vacuna",
    ruleId: "rule-vaccine",
    clientId: "cli2",
    clientName: "Andrés Salgado",
    petId: "pet3",
    petName: "Thor",
    destination: "andres.salgado@correo.es",
    status: "Entregado",
    subject: "Próxima dosis preventiva de Thor: Vacuna Rabia anual",
    body: "Hola Andrés Salgado,\n\nSegún el historial preventivo de Thor, se acerca la fecha recomendada para Vacuna Rabia anual (prevista para el 30/12/2026).",
    originType: "pet",
    originId: "pet3",
    originUrl: "../historial-clinico/HistorialClinico.html?petId=pet3",
    replyText: "",
    errorDetail: "",
    timeline: [
      { at: "15/12/2026 16:30", label: "Disparado por regla Vacunación 15 días antes" },
      { at: "15/12/2026 16:30", label: "Entregado vía SMTP" },
    ],
  },
  {
    id: "AV-2026-0405",
    dateIso: "2026-12-15",
    time: "11:00",
    channel: "telegram",
    channelMode: "api",
    type: "Cita",
    ruleId: "rule-apt-rem1",
    clientId: "cli8",
    clientName: "Hugo Ramos",
    petId: "pet9",
    petName: "Toby",
    destination: "@hugoramos_mad",
    status: "Leído",
    subject: "",
    body: "Recordatorio de cita en Clínica veterinaria El Rocho\n\nPaciente: Toby\nFecha: 22/12/2026 · 10:30\nMotivo: Revisión previa limpieza bucal",
    originType: "client",
    originId: "cli8",
    originUrl: "../clientes/Clientes.html?clientId=cli8",
    replyText: "",
    errorDetail: "",
    timeline: [
      { at: "15/12/2026 11:00", label: "Enviado vía Telegram Bot API (@VetElRochoBot)" },
      { at: "15/12/2026 11:06", label: "Leído por el propietario" },
    ],
  },
  {
    id: "AV-2026-0404",
    dateIso: "2026-12-14",
    time: "09:05",
    channel: "email",
    channelMode: "smtp",
    type: "Cita",
    ruleId: "rule-apt-rem1",
    clientId: "cli4",
    clientName: "Lucía Fernández",
    petId: "pet5",
    petName: "Bimba",
    destination: "lucia.fernandez@correo.es",
    status: "Omitido",
    subject: "",
    body: "Envío omitido automáticamente antes de salir de cola.",
    originType: "client",
    originId: "cli4",
    originUrl: "../clientes/Clientes.html?clientId=cli4",
    replyText: "",
    errorDetail: "Bloqueado por preferencias RGPD: la ficha de Lucía Fernández tiene desactivados los recordatorios asistenciales.",
    timeline: [
      { at: "14/12/2026 09:05", label: "Omitido por consentimiento en ficha de cliente" },
    ],
  },
];

export function renderNotificationsRuntimeJs() {
  return `
      const DEFAULT_NOTIFICATION_SETTINGS = ${JSON.stringify(NOTIFICATION_SETTINGS_SEED)};
      const DEFAULT_NOTIFICATION_LOG = ${JSON.stringify(NOTIFICATION_LOG_SEED)};

      function fmtNotifDateEs(iso) {
        if (!iso || !/^\\d{4}-\\d{2}-\\d{2}$/.test(String(iso))) return String(iso || '—');
        const [y, m, d] = String(iso).split('-');
        return d + '/' + m + '/' + y;
      }

      function ensureNotificationsSeed(st) {
        if (!st) return;
        const base = clone(DEFAULT_NOTIFICATION_SETTINGS);
        if (!st.notificationSettings || typeof st.notificationSettings !== 'object') {
          st.notificationSettings = base;
        } else {
          const ns = st.notificationSettings;
          ns.channels = {
            email: { ...base.channels.email, ...(ns.channels?.email || {}) },
            whatsapp: { ...base.channels.whatsapp, ...(ns.channels?.whatsapp || {}) },
            telegram: { ...base.channels.telegram, ...(ns.channels?.telegram || {}) },
          };
          ns.policy = { ...base.policy, ...(ns.policy || {}) };
          if (!Array.isArray(ns.policy.channelOrder) || ns.policy.channelOrder.length !== 3) {
            ns.policy.channelOrder = [...base.policy.channelOrder];
          }
          if (!Array.isArray(ns.rules) || !ns.rules.length) {
            ns.rules = base.rules;
          } else {
            base.rules.forEach(br => {
              if (!ns.rules.some(r => r && r.id === br.id)) ns.rules.push(br);
            });
          }
          if (!Array.isArray(ns.templates) || !ns.templates.length) {
            ns.templates = base.templates;
          } else {
            base.templates.forEach(bt => {
              if (!ns.templates.some(t => t && t.id === bt.id)) ns.templates.push(bt);
            });
          }
          ns.internalBell = {
            ...base.internalBell,
            ...(ns.internalBell || {}),
          };
          if (!Array.isArray(ns.internalBell.events) || !ns.internalBell.events.length) {
            ns.internalBell.events = base.internalBell.events;
          } else {
            base.internalBell.events.forEach(be => {
              if (!ns.internalBell.events.some(e => e && e.id === be.id)) ns.internalBell.events.push(be);
            });
          }
        }
        if (!Array.isArray(st.notificationLog)) {
          st.notificationLog = st._emptyDatabase ? [] : clone(DEFAULT_NOTIFICATION_LOG);
        }

        // Migrar campos de comunicaciones y RGPD en clientes sin pisar ediciones previas
        const seedClientComms = {
          cli1: { preferredChannel: 'whatsapp', acceptsDocs: true, acceptsMarketing: true, rgpdDate: '2025-04-12' },
          'cli-shelter': { preferredChannel: 'email', acceptsDocs: true, acceptsMarketing: false, rgpdDate: '2024-09-01', whatsappPhone: '644 902 110' },
          cli2: { preferredChannel: 'email', acceptsDocs: true, acceptsMarketing: false, rgpdDate: '2025-02-18' },
          cli3: { preferredChannel: 'telegram', acceptsDocs: true, acceptsMarketing: true, rgpdDate: '2025-06-22', telegramLinked: true, telegramHandle: '@elena_navarro', telegramLinkedAt: '2026-10-12' },
          cli4: { preferredChannel: 'none', acceptsDocs: false, acceptsMarketing: false, rgpdDate: '2025-08-03' },
          cli5: { preferredChannel: 'whatsapp', acceptsDocs: true, acceptsMarketing: false, rgpdDate: '2025-11-15' },
          cli6: { preferredChannel: 'default', acceptsDocs: true, acceptsMarketing: false, rgpdDate: '' },
          cli7: { preferredChannel: 'whatsapp', acceptsDocs: true, acceptsMarketing: false, rgpdDate: '2025-01-27' },
          cli8: { preferredChannel: 'telegram', acceptsDocs: true, acceptsMarketing: true, rgpdDate: '2026-01-14', telegramLinked: true, telegramHandle: '@hugoramos_mad', telegramLinkedAt: '2026-11-05' },
          cli9: { preferredChannel: 'default', acceptsDocs: true, acceptsMarketing: false, rgpdDate: '2026-03-20' },
        };
        (st.clients || []).forEach(c => {
          if (!c) return;
          const preset = seedClientComms[c.id] || {};
          if (c.rgpdDate === undefined) c.rgpdDate = c.rgpdInformed ? (preset.rgpdDate || '2026-03-01') : '';
          if (c.acceptsDocs === undefined) c.acceptsDocs = preset.acceptsDocs !== undefined ? preset.acceptsDocs : !!c.email;
          if (c.acceptsMarketing === undefined) c.acceptsMarketing = preset.acceptsMarketing !== undefined ? preset.acceptsMarketing : false;
          if (!c.preferredChannel) c.preferredChannel = preset.preferredChannel || (c.acceptsReminders === false ? 'none' : 'default');
          if (c.whatsappPhone === undefined) c.whatsappPhone = preset.whatsappPhone || '';
          if (c.telegramLinked === undefined) c.telegramLinked = !!preset.telegramLinked;
          if (c.telegramHandle === undefined) c.telegramHandle = preset.telegramHandle || '';
          if (c.telegramLinkedAt === undefined) c.telegramLinkedAt = preset.telegramLinkedAt || '';
        });
      }

      function getNotificationSettings() {
        ensureNotificationsSeed(state);
        return state.notificationSettings;
      }

      function getNotificationLog() {
        ensureNotificationsSeed(state);
        return state.notificationLog;
      }

      function notifChannelLabel(ch) {
        if (ch === 'whatsapp') return 'WhatsApp';
        if (ch === 'telegram') return 'Telegram';
        if (ch === 'email') return 'Correo electrónico';
        if (ch === 'none') return 'Solo llamada (sin avisos)';
        return 'Según clínica';
      }

      function isSpanishMobilePhone(raw) {
        const digits = String(raw || '').replace(/\\D/g, '');
        if (!digits) return false;
        const local = digits.startsWith('34') && digits.length === 11 ? digits.slice(2) : digits;
        return local.length === 9 && (local.startsWith('6') || local.startsWith('7'));
      }

      function normalizeWhatsAppPhone(raw) {
        const digits = String(raw || '').replace(/\\D/g, '');
        if (!digits) return '';
        if (digits.length === 9) return '34' + digits;
        return digits;
      }

      function buildAssistedWhatsAppUrl(phone, text) {
        const clean = normalizeWhatsAppPhone(phone);
        if (!clean) return '';
        return 'https://wa.me/' + clean + '?text=' + encodeURIComponent(String(text || ''));
      }

      function getChannelStatusSummary(channelId) {
        const ns = getNotificationSettings();
        const ch = ns.channels?.[channelId];
        if (!ch) return { configured: false, enabled: false, badge: 'Sin configurar', tone: 'slate', subtitle: '' };
        if (channelId === 'email') {
          const isApi = ch.mode === 'api';
          const configured = isApi
            ? !!(String(ch.apiEndpoint || '').trim() && ch.apiKeyConfigured && String(ch.fromEmail || '').trim())
            : !!(String(ch.smtpHost || '').trim() && String(ch.smtpUser || '').trim() && ch.smtpPassConfigured && String(ch.fromEmail || '').trim());
          let badge = !ch.enabled ? 'Desactivado' : (!configured ? 'Sin configurar' : (ch.lastTest?.ok === false ? 'Revisar' : (ns.policy.testMode ? 'Pruebas' : 'Conectado')));
          let tone = !ch.enabled ? 'slate' : (!configured ? 'slate' : (ch.lastTest?.ok === false ? 'amber' : (ns.policy.testMode ? 'sky' : 'emerald')));
          return {
            configured,
            enabled: !!ch.enabled,
            badge,
            tone,
            modeLabel: isApi ? 'API transaccional (' + String(ch.apiProvider || 'API').toUpperCase() + ')' : 'SMTP (' + (ch.smtpHost || 'sin host') + ':' + (ch.smtpPort || 587) + ')',
            subtitle: configured ? (ch.fromEmail || '') : 'Pendiente de completar datos del servidor',
          };
        }
        if (channelId === 'whatsapp') {
          const isAssisted = ch.mode === 'assisted';
          const configured = isAssisted
            ? !!String(ch.senderPhone || '').trim()
            : !!(String(ch.phoneNumberId || '').trim() && String(ch.wabaId || '').trim() && ch.accessTokenConfigured);
          let badge = !ch.enabled ? 'Desactivado' : (!configured ? 'Sin configurar' : (isAssisted ? 'Asistido' : (ch.lastTest?.ok === false ? 'Revisar' : (ns.policy.testMode ? 'Pruebas' : 'Conectado'))));
          let tone = !ch.enabled ? 'slate' : (!configured ? 'slate' : (isAssisted ? 'sky' : (ch.lastTest?.ok === false ? 'amber' : (ns.policy.testMode ? 'sky' : 'emerald'))));
          return {
            configured,
            enabled: !!ch.enabled,
            badge,
            tone,
            isAssisted,
            modeLabel: isAssisted ? 'WhatsApp asistido (wa.me / Web)' : 'WhatsApp Business Cloud API (Meta)',
            subtitle: isAssisted ? ('Teléfono clínica: ' + (ch.senderPhone || 'Sin indicar')) : (configured ? ('Tel. ' + (ch.senderPhone || '—') + ' · ID ' + ch.phoneNumberId) : 'Pendiente de credenciales de Meta'),
          };
        }
        if (channelId === 'telegram') {
          const configured = !!(String(ch.botUsername || '').trim() && ch.botTokenConfigured);
          let badge = !ch.enabled ? 'Desactivado' : (!configured ? 'Sin configurar' : (ch.lastTest?.ok === false ? 'Revisar' : (ns.policy.testMode ? 'Pruebas' : 'Conectado')));
          let tone = !ch.enabled ? 'slate' : (!configured ? 'slate' : (ch.lastTest?.ok === false ? 'amber' : (ns.policy.testMode ? 'sky' : 'emerald')));
          return {
            configured,
            enabled: !!ch.enabled,
            badge,
            tone,
            modeLabel: 'Bot API (' + (ch.updateMode === 'polling' ? 'Long Polling' : 'Webhook') + ')',
            subtitle: configured ? ('@' + String(ch.botUsername).replace(/^@/, '')) : 'Pendiente de token de @BotFather',
          };
        }
        return { configured: false, enabled: false, badge: 'Sin configurar', tone: 'slate', subtitle: '' };
      }

      function getClientCommunicationSummary(clientOrId, consentKind = 'care') {
        const cli = typeof clientOrId === 'string' ? getClientById(clientOrId) : clientOrId;
        const ns = getNotificationSettings();
        if (!cli) return { client: null, hasConsent: false, preferredChannel: 'none', effectiveChannel: null, channelLabel: 'Sin cliente', destination: '', availableChannels: [], warnings: ['Cliente no encontrado.'], canSend: false };

        const hasConsent = consentKind === 'docs'
          ? !!cli.acceptsDocs
          : (consentKind === 'marketing' ? !!cli.acceptsMarketing : !!cli.acceptsReminders);

        const waNum = String(cli.whatsappPhone || cli.phone || '').trim();
        const waStatus = getChannelStatusSummary('whatsapp');
        const tgStatus = getChannelStatusSummary('telegram');
        const emStatus = getChannelStatusSummary('email');

        const channels = {
          whatsapp: {
            id: 'whatsapp',
            label: 'WhatsApp',
            destination: waNum,
            mode: ns.channels.whatsapp.mode,
            ready: waStatus.enabled && waStatus.configured && !!waNum,
            reason: !waStatus.enabled ? 'Canal WhatsApp desactivado en Configuración' : (!waStatus.configured ? 'WhatsApp sin configurar' : (!waNum ? 'Sin teléfono móvil' : (!isSpanishMobilePhone(waNum) ? 'El teléfono indicado no parece móvil' : ''))),
          },
          telegram: {
            id: 'telegram',
            label: 'Telegram',
            destination: cli.telegramLinked ? (cli.telegramHandle || 'Chat vinculado') : '',
            mode: 'api',
            ready: tgStatus.enabled && tgStatus.configured && !!cli.telegramLinked,
            reason: !tgStatus.enabled ? 'Canal Telegram desactivado en Configuración' : (!tgStatus.configured ? 'Bot Telegram sin configurar' : (!cli.telegramLinked ? 'Telegram no vinculado en la ficha del cliente' : '')),
          },
          email: {
            id: 'email',
            label: 'Correo electrónico',
            destination: String(cli.email || '').trim(),
            mode: ns.channels.email.mode,
            ready: emStatus.enabled && emStatus.configured && !!String(cli.email || '').trim(),
            reason: !emStatus.enabled ? 'Canal Correo desactivado en Configuración' : (!emStatus.configured ? 'Correo sin configurar' : (!String(cli.email || '').trim() ? 'Cliente sin correo electrónico' : '')),
          },
        };

        const warnings = [];
        if (!cli.rgpdInformed) warnings.push('RGPD pendiente de constancia en la ficha.');
        if (!hasConsent) {
          const kindTxt = consentKind === 'docs' ? 'envío electrónico de documentos' : (consentKind === 'marketing' ? 'comunicaciones comerciales' : 'recordatorios asistenciales');
          warnings.push('El cliente no autoriza ' + kindTxt + '.');
        }
        const pref = cli.preferredChannel || 'default';
        if (pref === 'none') warnings.push('El cliente prefiere solo llamada telefónica (sin avisos automáticos).');
        if (waNum && !isSpanishMobilePhone(waNum) && (pref === 'whatsapp' || (!cli.whatsappPhone && pref === 'default'))) {
          warnings.push('El teléfono principal (' + waNum + ') no parece un móvil; añade un WhatsApp alternativo si aplica.');
        }

        let order = Array.isArray(ns.policy.channelOrder) ? [...ns.policy.channelOrder] : ['whatsapp', 'telegram', 'email'];
        if (pref !== 'default' && pref !== 'none' && channels[pref]) {
          order = ns.policy.enableFallback ? [pref, ...order.filter(c => c !== pref)] : [pref];
        }
        if (pref !== 'default' && pref !== 'none' && channels[pref] && !channels[pref].ready && channels[pref].reason) {
          warnings.push(channels[pref].reason + '.');
        }

        let effective = null;
        if (hasConsent && pref !== 'none' && !ns.policy.masterPaused) {
          for (const chId of order) {
            if (channels[chId]?.ready) { effective = channels[chId]; break; }
          }
        }
        if (ns.policy.masterPaused) warnings.push('Envíos automáticos pausados globalmente en Configuración → Avisos.');

        return {
          client: cli,
          hasConsent,
          preferredChannel: pref,
          effectiveChannel: effective ? effective.id : null,
          channelLabel: effective ? effective.label : (pref === 'none' || !hasConsent ? 'Sin avisos' : 'Sin canal disponible'),
          destination: effective ? effective.destination : '',
          mode: effective ? effective.mode : '',
          availableChannels: order.map(id => channels[id]).filter(Boolean),
          channelsMap: channels,
          warnings,
          canSend: !!effective,
        };
      }

      function renderNotificationTemplate(templateOrId, channel, vars = {}) {
        const ns = getNotificationSettings();
        const tpl = typeof templateOrId === 'string'
          ? (ns.templates || []).find(t => t.id === templateOrId)
          : templateOrId;
        const c = state.clinic || {};
        const map = {
          cliente_nombre: vars.cliente_nombre || 'Carlos Mendoza',
          mascota_nombre: vars.mascota_nombre || 'Kira',
          mascota_especie: vars.mascota_especie || 'Perro',
          cita_fecha: vars.cita_fecha || fmtNotifDateEs(getTodayIso()),
          cita_hora: vars.cita_hora || '10:30',
          cita_motivo: vars.cita_motivo || 'Revisión general',
          veterinario: vars.veterinario || 'Dra. Marta Gómez',
          clinica_nombre: vars.clinica_nombre || c.name || 'Clínica veterinaria El Rocho',
          clinica_telefono: vars.clinica_telefono || c.phone || '910 482 310',
          clinica_direccion: vars.clinica_direccion || c.address || 'Av. de la Veterinaria 14 · 28009 Madrid',
          vacuna_nombre: vars.vacuna_nombre || 'Vacuna Polivalente anual',
          vacuna_fecha: vars.vacuna_fecha || fmtNotifDateEs(shiftDemoDateStr(getTodayIso(), 15)),
          documento_numero: vars.documento_numero || 'FV2026-0042',
          importe_pendiente: vars.importe_pendiente || '48,50 €',
        };
        const replaceVars = (str) => String(str || '').replace(/\\{([a-z_]+)\\}/g, (_, k) => (k in map ? map[k] : '{' + k + '}'));
        if (!tpl) return { subject: '', body: '', buttons: [] };
        if (channel === 'email') {
          let body = replaceVars(tpl.emailBody);
          if (tpl.includeSignature && ns.channels.email.signature) body += '\\n\\n--\\n' + ns.channels.email.signature;
          if (tpl.includeLegalFooter && ns.channels.email.legalFooter) body += '\\n\\n' + ns.channels.email.legalFooter;
          return { subject: replaceVars(tpl.emailSubject), body, buttons: [] };
        }
        if (channel === 'telegram') {
          return { subject: '', body: replaceVars(tpl.telegramText), buttons: Array.isArray(tpl.telegramButtons) ? tpl.telegramButtons : [] };
        }
        return { subject: '', body: replaceVars(tpl.whatsappText), buttons: Array.isArray(tpl.whatsappButtons) ? tpl.whatsappButtons : [] };
      }

      function generateTelegramLinkToken(clientId) {
        const ns = getNotificationSettings();
        const bot = String(ns.channels?.telegram?.botUsername || 'VetElRochoBot').replace(/^@/, '').trim() || 'VetElRochoBot';
        const raw = (String(clientId || 'cli') + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).replace(/[^a-zA-Z0-9]/g, '').slice(0, 14).toUpperCase();
        const token = 'VR' + raw;
        const mins = Math.max(5, Number(ns.channels?.telegram?.linkExpiryMinutes) || 30);
        return {
          botUsername: bot,
          token,
          deepLink: 'https://t.me/' + bot + '?start=' + token,
          expiresInMinutes: mins,
        };
      }

      function logClientNotification(entry) {
        ensureNotificationsSeed(state);
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const dateIso = entry.dateIso || getTodayIso();
        const time = entry.time || (hh + ':' + mm);
        const id = entry.id || ('AV-' + dateIso.slice(0, 4) + '-' + String(Date.now()).slice(-4));
        const item = {
          id,
          dateIso,
          time,
          channel: entry.channel || 'whatsapp',
          channelMode: entry.channelMode || (state.notificationSettings?.channels?.[entry.channel || 'whatsapp']?.mode || 'api'),
          type: entry.type || 'Manual',
          ruleId: entry.ruleId || '',
          clientId: entry.clientId || '',
          clientName: entry.clientName || 'Cliente',
          petId: entry.petId || '',
          petName: entry.petName || '',
          destination: entry.destination || '',
          status: entry.status || 'Enviado',
          subject: entry.subject || '',
          body: entry.body || '',
          originType: entry.originType || '',
          originId: entry.originId || '',
          originUrl: entry.originUrl || '',
          replyText: entry.replyText || '',
          errorDetail: entry.errorDetail || '',
          timeline: Array.isArray(entry.timeline) && entry.timeline.length ? entry.timeline : [
            { at: fmtNotifDateEs(dateIso) + ' ' + time, label: entry.status === 'Fallido' ? 'Fallo en el envío' : (entry.status === 'Omitido' ? 'Omitido por preferencias del cliente' : 'Enviado vía ' + notifChannelLabel(entry.channel || 'whatsapp')) },
          ],
        };
        state.notificationLog.unshift(item);

        const ns = getNotificationSettings();
        if (item.status === 'Fallido' && ns.policy?.notifyBellOnFailure) {
          state.notifications.unshift({
            id: 'notif-fail-' + Date.now(),
            title: 'Fallo al enviar aviso (' + notifChannelLabel(item.channel) + ')',
            detail: item.clientName + (item.petName ? ' · ' + item.petName : '') + ' · Revisar contacto o reenviar',
            time: 'Ahora',
            target: '../configuracion-avisos/ConfiguracionAvisos.html?tab=registro&logId=' + encodeURIComponent(item.id),
            read: false,
          });
        }
        saveState(state);
        if (typeof window.refreshGlobalNotifications === 'function') window.refreshGlobalNotifications();
        return item;
      }
  `;
}
