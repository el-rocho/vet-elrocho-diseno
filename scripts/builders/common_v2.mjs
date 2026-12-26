// Shared canonical data, shell HTML, reusable modals, and shared runtime JS
// Used to generate all 10 self-contained VetElRocho Stitch screens with 100% coherence.

import { renderFollowupRuntimeJs } from "./followup_runtime.mjs";
import { addInvoiceExamples } from './invoice_examples.mjs';
import { economicDrafts } from './economic_drafts.mjs';
import { renderNotificationsRuntimeJs } from "./notifications_runtime.mjs";
import { renderAuthRuntimeJs } from "./auth_runtime.mjs";

export const CANONICAL_SEED = {
  clinic: {
    software: "VetElRocho",
    name: "Clínica veterinaria El Rocho",
    legalName: "Marta Gómez Navarro",
    cif: "45109283G",
    sanitaryRegistry: "CAM-28/0419",
    nimaCode: "2800914201",
    streetAddress: "Av. de la Veterinaria 14",
    postalCode: "28009",
    city: "Madrid",
    province: "Madrid",
    country: "España",
    address: "Av. de la Veterinaria 14 · 28009 Madrid",
    phone: "910 482 310",
    emergencyPhone: "600 911 240",
    email: "recepcion@vetelrocho.es",
    billingEmail: "facturacion@vetelrocho.es",
    website: "https://www.vetelrocho.es",
    iban: "ES21 2100 0418 4002 0009 8412",
    invoicePrefix: "F2026",
    rectifyingPrefix: "R2026",
    recapPrefix: "REC2026",
    quotePrefix: "P2026",
    invoiceFooter: "Titular: Marta Gómez Navarro (NIF 45109283G) · Colegiada nº 28/4109. Conforme al RGPD (UE) 2016/679, los datos se tratan para la prestación de servicios veterinarios y gestión fiscal.",
    logoDataUrl: "",
    hideBrandName: false,
    legalForm: "Autónomo / Persona física (IRPF)",
    differentiatedSectors: true,
    commonExpensesRule: "Imputación directa por sector + prorrata general en comunes",
    commonExpenseGroups: [
      {
        id: "common",
        name: "Gasto común (todas las actividades)",
        activityIds: ["vet", "shop", "grooming"],
      },
    ],
    provisionalProrrata: 100,
    separateSeriesByActivity: true,
    seriesPeriodicity: "annual",
    fiscalNotes: "",
    economicActivities: [
      {
        id: "vet",
        name: "Veterinaria",
        icon: "stethoscope",
        enabled: true,
        isPrimary: true,
        cnae: "7500",
        cnaeLabel: "Actividades veterinarias",
        iae: "013",
        iaeSection: "Sección 2ª (Profesional)",
        ivaRegime: "Régimen general",
        defaultIva: "21 % (General)",
        directTaxRegime: "IRPF · Estimación directa simplificada",
        irpfTaxId: "irpf-prof-15",
        irpfRate: 15,
        irpfWithholding: "15 % (Profesional general)",
        invoicePrefix: "FV2026",
        rectifyingPrefix: "RV2026",
        recapPrefix: "RECV2026",
        startDate: "2020-03-01",
      },
      {
        id: "shop",
        name: "Tienda de mascotas",
        icon: "shopping_bag",
        enabled: true,
        isPrimary: false,
        cnae: "4776",
        cnaeLabel: "Comercio al por menor de animales de compañía y artículos",
        iae: "659.7",
        iaeSection: "Sección 1ª (Empresarial)",
        ivaRegime: "Recargo de equivalencia",
        defaultIva: "Mixto (10 % / 21 %)",
        directTaxRegime: "IRPF · Estimación directa simplificada",
        irpfTaxId: "irpf-0",
        irpfRate: 0,
        irpfWithholding: "No aplica (0 %)",
        invoicePrefix: "FT2026",
        rectifyingPrefix: "RT2026",
        recapPrefix: "RECT2026",
        startDate: "2020-03-01",
      },
      {
        id: "grooming",
        name: "Peluquería de mascotas",
        icon: "content_cut",
        enabled: true,
        isPrimary: false,
        cnae: "9699",
        cnaeLabel: "Otros servicios personales n.c.o.p.",
        iae: "979.4",
        iaeSection: "Sección 1ª (Empresarial)",
        ivaRegime: "Régimen general",
        defaultIva: "21 % (General)",
        directTaxRegime: "IRPF · Estimación directa simplificada",
        irpfTaxId: "irpf-0",
        irpfRate: 0,
        irpfWithholding: "No aplica (0 %)",
        invoicePrefix: "FP2026",
        rectifyingPrefix: "RP2026",
        recapPrefix: "RECP2026",
        startDate: "2021-06-01",
      },
    ],
    activeUser: {
      staffId: "vet1",
      initials: "MG",
      name: "Dra. Marta Gómez",
      role: "Traumatología / General · Consulta 1",
    },
  },
  taxConfig: {
    ivaRates: [
      { id: "iva-21", code: "IVA21", name: "IVA General", rate: 21, scope: "both", isDefaultSales: true, isDefaultPurchases: true, active: true, validFrom: "2012-09-01", notes: "Tipo general aplicable a servicios veterinarios, peluquería y accesorios." },
      { id: "iva-10", code: "IVA10", name: "IVA Reducido", rate: 10, scope: "both", isDefaultSales: false, isDefaultPurchases: false, active: true, validFrom: "2012-09-01", notes: "Medicamentos veterinarios, alimentación animal y servicios de ganadería." },
      { id: "iva-4", code: "IVA4", name: "IVA Superreducido", rate: 4, scope: "both", isDefaultSales: false, isDefaultPurchases: false, active: true, validFrom: "2012-09-01", notes: "Tipo superreducido (determinados artículos y gastos sujetos al 4 %)." },
      { id: "iva-0", code: "IVA0", name: "Exento / No sujeto", rate: 0, scope: "both", isDefaultSales: false, isDefaultPurchases: false, active: true, validFrom: "2012-09-01", notes: "Operaciones exentas o no sujetas a IVA (seguros, tasas, amortizaciones)." },
    ],
    reRates: [
      { id: "re-52", code: "RE52", name: "RE General (IVA 21 %)", rate: 5.2, linkedIvaId: "iva-21", linkedIvaRate: 21, active: true, validFrom: "2012-09-01", notes: "Art. 161 LIVA · Comercio minorista en recargo de equivalencia." },
      { id: "re-14", code: "RE14", name: "RE Reducido (IVA 10 %)", rate: 1.4, linkedIvaId: "iva-10", linkedIvaRate: 10, active: true, validFrom: "2012-09-01", notes: "Art. 161 LIVA · Asociado al IVA reducido." },
      { id: "re-05", code: "RE05", name: "RE Superreducido (IVA 4 %)", rate: 0.5, linkedIvaId: "iva-4", linkedIvaRate: 4, active: true, validFrom: "2012-09-01", notes: "Art. 161 LIVA · Asociado al IVA superreducido." },
      { id: "re-175", code: "RE175", name: "RE Especial (1,75 %)", rate: 1.75, linkedIvaId: "", linkedIvaRate: null, active: false, validFrom: "2012-09-01", notes: "Tipo especial de recargo de equivalencia (desactivado por defecto en clínicas)." },
      { id: "re-0", code: "RE0", name: "Sin recargo (0 %)", rate: 0, linkedIvaId: "iva-0", linkedIvaRate: 0, active: true, validFrom: "2012-09-01", notes: "Operaciones exentas o sin recargo de equivalencia." },
    ],
    irpfRates: [
      { id: "irpf-prof-15", code: "IRPF15", name: "Profesional general", rate: 15, scope: "both", aeatModel: "111", isDefaultSales: true, isDefaultPurchases: true, active: true, validFrom: "2015-07-12", notes: "Retención general de actividades profesionales (Sección 2ª IAE)." },
      { id: "irpf-prof-7", code: "IRPF7", name: "Nuevo autónomo profesional", rate: 7, scope: "both", aeatModel: "111", isDefaultSales: false, isDefaultPurchases: false, active: true, validFrom: "2015-07-12", notes: "Año de inicio de la actividad profesional y los dos ejercicios siguientes." },
      { id: "irpf-rent-19", code: "IRPF19", name: "Arrendamientos de inmuebles", rate: 19, scope: "purchases", aeatModel: "115", isDefaultSales: false, isDefaultPurchases: false, active: true, validFrom: "2016-01-01", notes: "Retención en alquiler de local comercial o clínica (Modelo 115 / 180)." },
      { id: "irpf-agr-2", code: "IRPF2", name: "Actividades agrícolas / ganaderas", rate: 2, scope: "purchases", aeatModel: "111", isDefaultSales: false, isDefaultPurchases: false, active: false, validFrom: "2015-07-12", notes: "Retención reducida en determinados proveedores agrarios o ganaderos (desactivado por defecto en clínicas)." },
      { id: "irpf-mod-1", code: "IRPF1", name: "Actividades en módulos", rate: 1, scope: "purchases", aeatModel: "111", isDefaultSales: false, isDefaultPurchases: false, active: false, validFrom: "2015-07-12", notes: "Determinadas actividades empresariales en estimación objetiva (desactivado por defecto en clínicas)." },
      { id: "irpf-0", code: "IRPF0", name: "Sin retención (0 %)", rate: 0, scope: "both", aeatModel: "none", isDefaultSales: false, isDefaultPurchases: false, active: true, validFrom: "2015-07-12", notes: "Actividades empresariales (Sección 1ª IAE), sociedades o facturas sin retención." },
    ],
  },
  roomTypes: [
    { id: "rt-con", name: "Consulta" },
    { id: "rt-qui", name: "Quirófano" },
    { id: "rt-cur", name: "Enfermería / Curas" },
    { id: "rt-lab", name: "Laboratorio" },
    { id: "rt-rx", name: "Rayos X" },
    { id: "rt-eco", name: "Ecografías" },
    { id: "rt-fis", name: "Fisioterapia / Rehabilitación" },
    { id: "rt-hos", name: "Hospitalización" },
    { id: "rt-rec", name: "Recepción" },
    { id: "rt-adm", name: "Administración" },
    { id: "rt-pel", name: "Peluquería / Bienestar" },
    { id: "rt-otr", name: "Otra zona" },
  ],
  rooms: [
    { id: "room-1", name: "Consulta 1", type: "Consulta", bookableInAgenda: true, active: true, notes: "Consulta general, traumatología y exploración física." },
    { id: "room-2", name: "Consulta 2", type: "Consulta", bookableInAgenda: true, active: true, notes: "Medicina interna y seguimiento clínico." },
    { id: "room-8", name: "Consulta felinos", type: "Consulta", bookableInAgenda: true, active: true, notes: "Consulta cat-friendly libre de estrés con feromonas y báscula felina." },
    { id: "room-3", name: "Quirófano", type: "Quirófano", bookableInAgenda: true, active: true, notes: "Cirugía, odontología y anestesia inhalatoria con monitorización." },
    { id: "room-4", name: "Sala de Curas", type: "Enfermería / Curas", bookableInAgenda: true, active: true, notes: "Curas, retirada de puntos, extracciones, vacunas y preparación clínica." },
    { id: "room-9", name: "Rayos X e imagen", type: "Rayos X", bookableInAgenda: true, active: true, notes: "Radiografía digital directa, ecografía abdominal y ecocardiografía." },
    { id: "room-10", name: "Fisioterapia", type: "Fisioterapia / Rehabilitación", bookableInAgenda: true, active: true, notes: "Láser terapéutico, hidroterapia, ejercicios asistidos y rehabilitación funcional." },
    { id: "room-5", name: "Hospitalización", type: "Hospitalización", bookableInAgenda: false, active: true, notes: "Área de jaulas, fluidoterapia y vigilancia clínica." },
    { id: "room-6", name: "Recepción", type: "Recepción", bookableInAgenda: false, active: true, notes: "Atención al cliente, mostrador de ventas, caja y citas." },
    { id: "room-7", name: "Peluquería", type: "Peluquería / Bienestar", bookableInAgenda: true, active: true, notes: "Baños terapéuticos, higiene y estética canina y felina." },
  ],
  staff: [
    {
      id: "vet1",
      name: "Dra. Marta Gómez",
      category: "Veterinario",
      role: "Traumatología / General",
      collegiateNumber: "Col. 28/4109",
      dni: "45109283G",
      phone: "619 204 810",
      email: "marta.gomez@vetelrocho.es",
      room: "Consulta 1",
      hireDate: "2020-03-01",
      contractType: "Jornada completa",
      agendaEnabled: true,
      active: true,
      notes: "Dirección clínica y responsable de traumatología y medicina general.",
    },
    {
      id: "vet2",
      name: "Dr. Alejandro Vidal",
      category: "Veterinario",
      role: "Cirugía",
      collegiateNumber: "Col. 28/3821",
      dni: "50381920Y",
      phone: "622 819 304",
      email: "alejandro.vidal@vetelrocho.es",
      room: "Quirófano",
      hireDate: "2021-01-15",
      contractType: "Jornada completa",
      agendaEnabled: true,
      active: true,
      notes: "Cirugía de tejidos blandos, odontología y anestesia inhalatoria.",
    },
    {
      id: "vet3",
      name: "Dra. Elena Pastor",
      category: "Veterinario",
      role: "Medicina Interna",
      collegiateNumber: "Col. 28/4512",
      dni: "48920174W",
      phone: "635 901 442",
      email: "elena.pastor@vetelrocho.es",
      room: "Consulta 2",
      hireDate: "2022-06-01",
      contractType: "Jornada completa",
      agendaEnabled: true,
      active: true,
      notes: "Ecografía abdominal, medicina felina y patología interna.",
    },
    {
      id: "vet4",
      name: "Laura Navarro (ATV)",
      category: "ATV / Auxiliar",
      role: "Auxiliar Veterinaria",
      collegiateNumber: "",
      dni: "51829304T",
      phone: "644 128 730",
      email: "laura.navarro@vetelrocho.es",
      room: "Sala de Curas",
      hireDate: "2022-09-12",
      contractType: "Jornada completa",
      agendaEnabled: true,
      active: true,
      notes: "Curas postoperatorias, extracciones, apoyo en quirófano y laboratorio interno.",
    },
    {
      id: "rec1",
      name: "Carmen Ruiz",
      category: "Recepción / Administración",
      role: "Administración y Gestión",
      collegiateNumber: "",
      dni: "47201938G",
      phone: "618 450 921",
      email: "carmen.ruiz@vetelrocho.es",
      room: "Recepción",
      hireDate: "2020-05-04",
      contractType: "Jornada completa",
      agendaEnabled: false,
      active: true,
      notes: "Facturación, caja, gastos, proveedores, coordinación con protectoras y gestión administrativa.",
    },
    {
      id: "rec2",
      name: "Nuria Castro",
      category: "Recepción / Administración",
      role: "Recepción y Atención al Cliente",
      collegiateNumber: "",
      dni: "51492038K",
      phone: "617 308 415",
      email: "nuria.castro@vetelrocho.es",
      room: "Recepción",
      hireDate: "2024-09-02",
      contractType: "Jornada completa",
      agendaEnabled: false,
      active: true,
      notes: "Mostrador, atención al cliente, agenda de citas, ventas de tienda, peluquería y cobros diarios.",
    },
    {
      id: "aux1",
      name: "Sergio Martín",
      category: "ATV / Auxiliar",
      role: "Auxiliar Clínico",
      collegiateNumber: "",
      dni: "53019284Y",
      phone: "659 310 228",
      email: "sergio.martin@vetelrocho.es",
      room: "Hospitalización",
      hireDate: "2024-02-01",
      contractType: "Jornada completa",
      agendaEnabled: true,
      active: true,
      notes: "Seguimiento de hospitalización, constantes, fluidoterapia y reposición de stock.",
    },
    {
      id: "pel1",
      name: "Paula Serrano",
      category: "Peluquería",
      role: "Peluquera Canina y Felina",
      collegiateNumber: "",
      dni: "52640193R",
      phone: "661 482 109",
      email: "paula.serrano@vetelrocho.es",
      room: "Peluquería",
      hireDate: "2023-04-03",
      contractType: "Jornada completa",
      agendaEnabled: true,
      active: true,
      notes: "Baños terapéuticos, arreglos de raza a tijera, deslanado y peluquería felina cat-friendly.",
    },
  ],
  staffSchedules: {
    vet1: [
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "10:00", end: "13:30" }],
      [],
    ],
    vet2: [
      [{ start: "09:00", end: "14:30" }, { start: "16:30", end: "19:30" }],
      [{ start: "09:00", end: "14:30" }, { start: "16:30", end: "19:30" }],
      [{ start: "09:00", end: "14:30" }, { start: "16:30", end: "19:30" }],
      [{ start: "09:00", end: "14:30" }, { start: "16:30", end: "19:30" }],
      [{ start: "09:00", end: "14:30" }, { start: "16:30", end: "19:30" }],
      [],
      [],
    ],
    vet3: [
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "10:00", end: "14:00" }],
      [],
    ],
    vet4: [
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "19:00" }],
      [{ start: "10:00", end: "13:30" }],
      [],
    ],
    rec1: [
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "10:00", end: "14:00" }],
      [],
    ],
    rec2: [
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "09:00", end: "14:00" }, { start: "16:00", end: "20:00" }],
      [{ start: "10:00", end: "14:00" }],
      [],
    ],
    aux1: [
      [],
      [{ start: "08:30", end: "15:30" }],
      [{ start: "08:30", end: "15:30" }],
      [{ start: "08:30", end: "15:30" }],
      [{ start: "08:30", end: "15:30" }],
      [{ start: "08:30", end: "15:30" }],
      [],
    ],
    pel1: [
      [],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:30", end: "14:00" }, { start: "16:00", end: "19:30" }],
      [{ start: "09:30", end: "14:00" }],
      [],
    ],
  },
  restEvents: [
    {
      id: "rest-hol-2026-12-25",
      kind: "holiday",
      staffId: "",
      startDate: "2026-12-25",
      endDate: "2026-12-25",
      title: "Natividad del Señor (Navidad)",
      notes: "Festivo nacional — clínica cerrada.",
    },
    {
      id: "rest-abs-vet1-2026-12-18",
      kind: "absence",
      staffId: "vet1",
      startDate: "2026-12-18",
      endDate: "2026-12-18",
      title: "Formación",
      notes: "Jornada de actualización en traumatología veterinaria.",
    },
    {
      id: "rest-vac-vet3-2026-12-21",
      kind: "vacation",
      staffId: "vet3",
      startDate: "2026-12-21",
      endDate: "2026-12-23",
      title: "Vacaciones de invierno",
      notes: "Cobertura en consulta interna por Dra. Marta Gómez.",
    },
    {
      id: "rest-vac-pel1-2026-12-28",
      kind: "vacation",
      staffId: "pel1",
      startDate: "2026-12-28",
      endDate: "2026-12-30",
      title: "Vacaciones de fin de año",
      notes: "",
    },
  ],
  tasks: [
    {
      id: "T-2026-001",
      staffId: "rec1",
      staffName: "Carmen Ruiz",
      title: "Enviar presupuesto de cirugía dental por WhatsApp",
      details: "Confirmar si autoriza analítica preanestésica completa antes de reservar quirófano.",
      priority: "Urgente",
      dueDate: "2026-12-15",
      clientId: "cli1",
      clientName: "Carlos Mendoza",
      status: "Pendiente",
    },
    {
      id: "T-2026-002",
      staffId: "vet4",
      staffName: "Laura Navarro (ATV)",
      title: "Revisar cartillas de microchip pendientes de firma",
      details: "Comprobar los 12 pasaportes del lote de la semana pasada antes de la entrega a la protectora.",
      priority: "Normal",
      dueDate: "2026-12-16",
      clientId: "cli-shelter",
      clientName: "Protectora Huellas del Sur",
      status: "Pendiente",
    },
    {
      id: "T-2026-003",
      staffId: "vet1",
      staffName: "Dra. Marta Gómez",
      title: "Llamar con resultados de bioquímica de Thor",
      details: "Explicar evolución de valores renales y confirmar revisión de control en 15 días.",
      priority: "Urgente",
      dueDate: "2026-12-17",
      clientId: "cli2",
      clientName: "Andrés Salgado",
      status: "Pendiente",
    },
    {
      id: "T-2026-004",
      staffId: "vet3",
      staffName: "Dra. Elena Pastor",
      title: "Comprobar evolución digestiva de Misu (llamada control)",
      details: "Confirmar tolerancia a dieta Urinary y ausencia de vómitos tras ajuste nutricional.",
      priority: "Normal",
      dueDate: "2026-12-17",
      clientId: "cli3",
      clientName: "Elena Navarro",
      status: "Pendiente",
      followupId: "FU-2026-002",
    },
    {
      id: "T-2026-005",
      staffId: "aux1",
      staffName: "Sergio Martín",
      title: "Repasar pedido mínimo de Royal Canin Renal 7 kg",
      details: "Quedan pocas unidades en lineal de recepción; anotar reposición para proveedor.",
      priority: "Baja",
      dueDate: "2026-12-17",
      clientId: null,
      clientName: null,
      status: "Pendiente",
    },
    {
      id: "T-2026-006",
      staffId: "vet2",
      staffName: "Dr. Alejandro Vidal",
      title: "Confirmar ayuno preoperatorio de Simba",
      details: "Recordar retirar alimento 12 h antes y agua 2 h antes de la intervención programada.",
      priority: "Normal",
      dueDate: "2026-12-18",
      clientId: "cli5",
      clientName: "Patricia Morales",
      status: "Pendiente",
    },
    {
      id: "T-2026-007",
      staffId: "rec1",
      staffName: "Carmen Ruiz",
      title: "Enviar recordatorio de cita dental",
      details: "Confirmado telefónicamente con la propietaria a las 09:15.",
      priority: "Baja",
      dueDate: "2026-12-17",
      clientId: "cli6",
      clientName: "Sofía Ortega",
      status: "Completada",
    },
    {
      id: "T-2026-008",
      staffId: "rec1",
      staffName: "Carmen Ruiz",
      title: "Llamar a la propietaria de Bimba para reprogramar la revisión dermatológica",
      details: "La cita del 14 dic quedó en inasistencia y la del 17 dic fue cancelada. Confirmar nuevo día y hora para el seguimiento.",
      priority: "Urgente",
      dueDate: "2026-12-17",
      clientId: "cli4",
      clientName: "Lucía Fernández",
      status: "Pendiente",
      followupId: "FU-2026-004",
    },
  ],
  appointmentTypes: [
    "Consulta general / Traumatología",
    "Vacunación y desparasitación",
    "Revisión de seguimiento",
    "Urgencia",
    "Cirugía programada",
  ],
  notifications: [
    {
      id: "notif1",
      title: "Resultado analítica disponible",
      detail: "Thor (Perro) · Bioquímica completa",
      time: "Hace 12 min",
      target: "../historial-clinico/HistorialClinico.html?petId=pet3",
      read: false,
    },
    {
      id: "notif2",
      title: "Paciente en consulta",
      detail: "Kira (Border Collie) · Cita 10:00",
      time: "Hace 6 min",
      target: "../cita/Cita.html?appointmentId=C-2026-1142",
      read: false,
    },
    {
      id: "notif3",
      title: "Confirmación recibida",
      detail: "Nala (Gato) confirmó cita de las 12:30",
      time: "Hace 25 min",
      target: "../cita/Cita.html?appointmentId=C-2026-1146",
      read: false,
    },
  ],
  clients: [
    {
      id: "cli1",
      name: "Carlos Mendoza",
      type: "Particular",
      dni: "51903421B",
      foreignId: false,
      dob: "1984-05-18",
      sex: "Hombre",
      phone: "612 340 891",
      phone2: "914 203 118",
      email: "cmendoza@correo.es",
      address: "Av. de América 18, 1º A",
      postalCode: "28028",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "Mapfre Mascotas",
      policyNumber: "MPF-2026-88412",
      referralSource: "Recomendación de un cliente o amigo",
      rgpdInformed: true,
      acceptsReminders: true,
      plan: "Plan Preventivo Anual",
      status: "Cita próxima",
      lastVisit: "17 dic 2026",
      nextVisit: "24 dic 2026",
      notes: "Prefiere confirmación por WhatsApp. Autorizado para recibir analíticas por correo.",
    },
    {
      id: "cli-shelter",
      name: "Protectora Huellas del Sur",
      type: "Refugio / Protectora",
      dni: "G84920131",
      foreignId: false,
      dob: "",
      sex: "Sin especificar",
      phone: "916 420 815",
      phone2: "644 902 110",
      email: "veterinaria@huellasdelsur.org",
      address: "Camino de la Vega s/n",
      postalCode: "28901",
      city: "Getafe",
      province: "Madrid",
      country: "España",
      insurer: "",
      policyNumber: "",
      referralSource: "Derivado de otro veterinario",
      rgpdInformed: true,
      acceptsReminders: true,
      applyIrpf: true,
      monthlyRecapBilling: true,
      plan: "Convenio Protectora",
      status: "Cita próxima",
      lastVisit: "17 dic 2026",
      nextVisit: "18 dic 2026",
      notes: "Facturación mensual agrupada por lote. Autorizados para recogida: Elena y Sergio.",
    },
    {
      id: "cli2",
      name: "Andrés Salgado",
      type: "Particular",
      dni: "08451290D",
      foreignId: false,
      dob: "1979-11-03",
      sex: "Hombre",
      phone: "612 340 918",
      phone2: "",
      email: "andres.salgado@correo.es",
      address: "C/ Alcalá 214, 5º D",
      postalCode: "28028",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "Santalucía Mascotas",
      policyNumber: "STL-901244",
      referralSource: "Google",
      rgpdInformed: true,
      acceptsReminders: true,
      plan: "Plan Preventivo Anual",
      status: "Plan activo",
      lastVisit: "17 dic 2026",
      nextVisit: "—",
      notes: "Solicita factura con CIF empresarial para perro de trabajo.",
    },
    {
      id: "cli3",
      name: "Elena Navarro",
      type: "Particular",
      dni: "39104822S",
      foreignId: false,
      dob: "1991-02-24",
      sex: "Mujer",
      phone: "645 812 034",
      phone2: "",
      email: "elena.navarro@correo.es",
      address: "C/ Velázquez 89, 2º Izq",
      postalCode: "28006",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "Barkibu",
      policyNumber: "BKB-448210",
      referralSource: "Instagram",
      rgpdInformed: true,
      acceptsReminders: true,
      plan: "Plan Senior Felino",
      status: "Plan activo",
      lastVisit: "17 dic 2026",
      nextVisit: "—",
      notes: "Misu requiere transportín cubierto en sala de espera.",
    },
    {
      id: "cli4",
      name: "Lucía Fernández",
      type: "Particular",
      dni: "47291834Q",
      foreignId: false,
      dob: "1988-09-12",
      sex: "Mujer",
      phone: "678 192 445",
      phone2: "",
      email: "lucia.fernandez@correo.es",
      address: "C/ Mayor 42, 3º B",
      postalCode: "28013",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "",
      policyNumber: "",
      referralSource: "Clínica (cartel)",
      rgpdInformed: true,
      acceptsReminders: false,
      plan: "Sin plan",
      status: "Activo",
      lastVisit: "14 dic 2026",
      nextVisit: "—",
      notes: "Acude habitualmente en horario de tarde.",
    },
    {
      id: "cli5",
      name: "Patricia Morales",
      type: "Particular",
      dni: "50291847R",
      foreignId: false,
      dob: "1982-07-30",
      sex: "Mujer",
      phone: "689 441 720",
      phone2: "915 760 442",
      email: "pmorales@correo.es",
      address: "C/ Goya 64, 4º C",
      postalCode: "28001",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "Adeslas Mascotas",
      policyNumber: "ADE-772190",
      referralSource: "Página web de la clínica",
      rgpdInformed: true,
      acceptsReminders: true,
      plan: "Sin plan",
      status: "Activo",
      lastVisit: "17 dic 2026",
      nextVisit: "—",
      notes: "Ayuno preoperatorio siempre confirmado telefónicamente.",
    },
    {
      id: "cli6",
      name: "Sofía Ortega",
      type: "Particular",
      dni: "44810293Z",
      foreignId: false,
      dob: "1994-04-08",
      sex: "Mujer",
      phone: "633 774 510",
      phone2: "",
      email: "sofia.ortega@correo.es",
      address: "Pº de la Castellana 120",
      postalCode: "28046",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "",
      policyNumber: "",
      referralSource: "TikTok",
      rgpdInformed: false,
      acceptsReminders: true,
      plan: "Sin plan",
      status: "Activo",
      lastVisit: "17 dic 2026",
      nextVisit: "—",
      notes: "Interesada en presupuesto para limpieza dental.",
    },
    {
      id: "cli7",
      name: "Roberto Díaz",
      type: "Particular",
      dni: "11928374E",
      foreignId: false,
      dob: "1975-12-19",
      sex: "Hombre",
      phone: "622 908 112",
      phone2: "622 908 113",
      email: "roberto.diaz@correo.es",
      address: "C/ Serrano 32, Bajo B",
      postalCode: "28001",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "",
      policyNumber: "",
      referralSource: "Facebook",
      rgpdInformed: true,
      acceptsReminders: true,
      plan: "Sin plan",
      status: "Activo",
      lastVisit: "17 dic 2026",
      nextVisit: "—",
      notes: "Contacto alternativo: Marta Díaz (622 908 113).",
    },
    {
      id: "cli8",
      name: "Hugo Ramos",
      type: "Particular",
      dni: "72819304Q",
      foreignId: false,
      dob: "1986-03-15",
      sex: "Hombre",
      phone: "688 776 655",
      phone2: "",
      email: "hugo.ramos@correo.es",
      address: "C/ Narváez 15, 2º D",
      postalCode: "28009",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "Kalibo",
      policyNumber: "KLB-31098",
      referralSource: "Anuncio en internet",
      rgpdInformed: true,
      acceptsReminders: true,
      plan: "Plan Preventivo Anual",
      status: "Cita próxima",
      lastVisit: "14 dic 2026",
      nextVisit: "22 dic 2026",
      notes: "Limpieza bucal programada para el 23 dic.",
    },
    {
      id: "cli9",
      name: "Laura Serrano",
      type: "Particular",
      dni: "49102837E",
      foreignId: false,
      dob: "1990-08-21",
      sex: "Mujer",
      phone: "645 118 209",
      phone2: "",
      email: "laura.serrano@correo.es",
      address: "C/ O'Donnell 31, 4º A",
      postalCode: "28009",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      insurer: "",
      policyNumber: "",
      referralSource: "Clínica (cartel)",
      rgpdInformed: true,
      acceptsReminders: true,
      plan: "Sin plan",
      status: "Activo",
      lastVisit: "16 dic 2026",
      nextVisit: "—",
      notes: "Recogida habitual de alimentación clínica en mostrador.",
    },
  ],
  speciesCatalog: [
    {
      id: "sp-perro",
      name: "Perro",
      breeds: [
        { id: "br-p-akita", name: "Akita Inu", isPppAnnex1: true },
        { id: "br-p-amstaff", name: "American Staffordshire Terrier", isPppAnnex1: true },
        { id: "br-p-beagle", name: "Beagle", isPppAnnex1: false },
        { id: "br-p-bichon-frise", name: "Bichón Frisé", isPppAnnex1: false },
        { id: "br-p-bichon-maltes", name: "Bichón Maltés", isPppAnnex1: false },
        { id: "br-p-bodeguero", name: "Bodeguero Andaluz", isPppAnnex1: false },
        { id: "br-p-border", name: "Border Collie", isPppAnnex1: false },
        { id: "br-p-boxer", name: "Boxer", isPppAnnex1: false },
        { id: "br-p-braco", name: "Braco Alemán", isPppAnnex1: false },
        { id: "br-p-breton", name: "Bretón (Épagneul Bretón)", isPppAnnex1: false },
        { id: "br-p-bulldog-fr", name: "Bulldog Francés", isPppAnnex1: false },
        { id: "br-p-bulldog-en", name: "Bulldog Inglés", isPppAnnex1: false },
        { id: "br-p-caniche", name: "Caniche", isPppAnnex1: false },
        { id: "br-p-carlino", name: "Carlino (Pug)", isPppAnnex1: false },
        { id: "br-p-cavalier", name: "Cavalier King Charles Spaniel", isPppAnnex1: false },
        { id: "br-p-chihuahua", name: "Chihuahua", isPppAnnex1: false },
        { id: "br-p-cocker", name: "Cocker Spaniel Inglés", isPppAnnex1: false },
        { id: "br-p-dalmata", name: "Dálmata", isPppAnnex1: false },
        { id: "br-p-doberman", name: "Doberman", isPppAnnex1: false },
        { id: "br-p-dogo-arg", name: "Dogo Argentino", isPppAnnex1: true },
        { id: "br-p-fila", name: "Fila Brasileiro", isPppAnnex1: true },
        { id: "br-p-galgo", name: "Galgo Español", isPppAnnex1: false },
        { id: "br-p-golden", name: "Golden Retriever", isPppAnnex1: false },
        { id: "br-p-husky", name: "Husky Siberiano", isPppAnnex1: false },
        { id: "br-p-jack-russell", name: "Jack Russell Terrier", isPppAnnex1: false },
        { id: "br-p-labrador", name: "Labrador Retriever", isPppAnnex1: false },
        { id: "br-p-mastin", name: "Mastín Español", isPppAnnex1: false },
        { id: "br-p-mestizo", name: "Mestizo", isPppAnnex1: false },
        { id: "br-p-pastor-aleman", name: "Pastor Alemán", isPppAnnex1: false },
        { id: "br-p-malinois", name: "Pastor Belga Malinois", isPppAnnex1: false },
        { id: "br-p-agua", name: "Perro de Agua Español", isPppAnnex1: false },
        { id: "br-p-pitbull", name: "Pit Bull Terrier", isPppAnnex1: true },
        { id: "br-p-podenco", name: "Podenco", isPppAnnex1: false },
        { id: "br-p-pomerania", name: "Pomerania", isPppAnnex1: false },
        { id: "br-p-rottweiler", name: "Rottweiler", isPppAnnex1: true },
        { id: "br-p-schnauzer", name: "Schnauzer", isPppAnnex1: false },
        { id: "br-p-setter", name: "Setter Irlandés", isPppAnnex1: false },
        { id: "br-p-shiba", name: "Shiba Inu", isPppAnnex1: false },
        { id: "br-p-shih-tzu", name: "Shih Tzu", isPppAnnex1: false },
        { id: "br-p-staffy", name: "Staffordshire Bull Terrier", isPppAnnex1: true },
        { id: "br-p-teckel", name: "Teckel (Dachshund)", isPppAnnex1: false },
        { id: "br-p-tosa", name: "Tosa Inu", isPppAnnex1: true },
        { id: "br-p-westy", name: "West Highland White Terrier", isPppAnnex1: false },
        { id: "br-p-yorkshire", name: "Yorkshire Terrier", isPppAnnex1: false },
      ],
    },
    {
      id: "sp-gato",
      name: "Gato",
      breeds: [
        { id: "br-g-abisinio", name: "Abisinio", isPppAnnex1: false },
        { id: "br-g-angora", name: "Angora Turco", isPppAnnex1: false },
        { id: "br-g-azul-ruso", name: "Azul Ruso", isPppAnnex1: false },
        { id: "br-g-bengali", name: "Bengalí", isPppAnnex1: false },
        { id: "br-g-birmano", name: "Birmano", isPppAnnex1: false },
        { id: "br-g-bombay", name: "Bombay", isPppAnnex1: false },
        { id: "br-g-bosque", name: "Bosque de Noruega", isPppAnnex1: false },
        { id: "br-g-british", name: "British Shorthair", isPppAnnex1: false },
        { id: "br-g-comun", name: "Común Europeo", isPppAnnex1: false },
        { id: "br-g-exotico", name: "Exótico de Pelo Corto", isPppAnnex1: false },
        { id: "br-g-maine", name: "Maine Coon", isPppAnnex1: false },
        { id: "br-g-mestizo", name: "Mestizo", isPppAnnex1: false },
        { id: "br-g-oriental", name: "Oriental", isPppAnnex1: false },
        { id: "br-g-persa", name: "Persa", isPppAnnex1: false },
        { id: "br-g-ragdoll", name: "Ragdoll", isPppAnnex1: false },
        { id: "br-g-scottish", name: "Scottish Fold", isPppAnnex1: false },
        { id: "br-g-siames", name: "Siamés", isPppAnnex1: false },
        { id: "br-g-sphynx", name: "Sphynx", isPppAnnex1: false },
      ],
    },
    {
      id: "sp-conejo",
      name: "Conejo",
      breeds: [
        { id: "br-c-angora", name: "Angora", isPppAnnex1: false },
        { id: "br-c-belier", name: "Belier (Lop)", isPppAnnex1: false },
        { id: "br-c-leon", name: "Cabeza de León", isPppAnnex1: false },
        { id: "br-c-comun", name: "Común / Mestizo", isPppAnnex1: false },
        { id: "br-c-enano", name: "Enano / Toy", isPppAnnex1: false },
        { id: "br-c-gigante", name: "Gigante de Flandes", isPppAnnex1: false },
        { id: "br-c-holandes", name: "Holandés", isPppAnnex1: false },
        { id: "br-c-rex", name: "Rex", isPppAnnex1: false },
      ],
    },
    {
      id: "sp-ave",
      name: "Ave",
      breeds: [
        { id: "br-a-agapornis", name: "Agapornis", isPppAnnex1: false },
        { id: "br-a-cacatua", name: "Cacatúa", isPppAnnex1: false },
        { id: "br-a-canario", name: "Canario", isPppAnnex1: false },
        { id: "br-a-cotorra", name: "Cotorra", isPppAnnex1: false },
        { id: "br-a-diamante", name: "Diamante Mandarín", isPppAnnex1: false },
        { id: "br-a-guacamayo", name: "Guacamayo", isPppAnnex1: false },
        { id: "br-a-amazonas", name: "Loro Amazonas", isPppAnnex1: false },
        { id: "br-a-ninfa", name: "Ninfa (Carolina)", isPppAnnex1: false },
        { id: "br-a-periquito", name: "Periquito", isPppAnnex1: false },
        { id: "br-a-yaco", name: "Yaco (Loro Gris)", isPppAnnex1: false },
      ],
    },
    {
      id: "sp-roedor",
      name: "Roedor",
      breeds: [
        { id: "br-r-chinchilla", name: "Chinchilla", isPppAnnex1: false },
        { id: "br-r-cobaya", name: "Cobaya", isPppAnnex1: false },
        { id: "br-r-degu", name: "Degú", isPppAnnex1: false },
        { id: "br-r-roborowski", name: "Hámster Roborowski", isPppAnnex1: false },
        { id: "br-r-ruso", name: "Hámster Ruso", isPppAnnex1: false },
        { id: "br-r-sirio", name: "Hámster Sirio", isPppAnnex1: false },
        { id: "br-r-jerbo", name: "Jerbo", isPppAnnex1: false },
        { id: "br-r-rata", name: "Rata doméstica", isPppAnnex1: false },
      ],
    },
    {
      id: "sp-huron",
      name: "Hurón",
      breeds: [
        { id: "br-h-albino", name: "Albino", isPppAnnex1: false },
        { id: "br-h-canela", name: "Canela", isPppAnnex1: false },
        { id: "br-h-champan", name: "Champán", isPppAnnex1: false },
        { id: "br-h-sable", name: "Sable / Común", isPppAnnex1: false },
      ],
    },
    {
      id: "sp-reptil",
      name: "Reptil",
      breeds: [
        { id: "br-rep-camaleon", name: "Camaleón del Yemen", isPppAnnex1: false },
        { id: "br-rep-pogona", name: "Dragón Barbudo (Pogona)", isPppAnnex1: false },
        { id: "br-rep-gecko", name: "Gecko Leopardo", isPppAnnex1: false },
        { id: "br-rep-iguana", name: "Iguana Verde", isPppAnnex1: false },
        { id: "br-rep-serpiente", name: "Serpiente del Maíz", isPppAnnex1: false },
        { id: "br-rep-agua", name: "Tortuga de agua (Trachemys)", isPppAnnex1: false },
        { id: "br-rep-tierra", name: "Tortuga de tierra (Testudo)", isPppAnnex1: false },
      ],
    },
    {
      id: "sp-exotico",
      name: "Exótico",
      breeds: [
        { id: "br-e-erizo", name: "Erizo africano", isPppAnnex1: false },
        { id: "br-e-minipig", name: "Minipig (Cerdo vietnamita)", isPppAnnex1: false },
        { id: "br-e-petauro", name: "Petauro del azúcar", isPppAnnex1: false },
        { id: "br-e-otro", name: "Otro exótico", isPppAnnex1: false },
      ],
    },
  ],
  pets: [
    {
      id: "pet1",
      name: "Kira",
      species: "Perro",
      breed: "Border Collie",
      sex: "Hembra",
      neutered: true,
      dob: "14 mar 2021",
      age: "5 años",
      weight: 18.4,
      chip: "941000024819204",
      passport: "ES2800419283",
      coatColor: "Negro y blanco (pelo semilargo)",
      habitat: "Interior con paseos frecuentes · Actividad alta",
      temperament: "Nervioso",
      diet: "Pienso gastrointestinal digestivo (2 tomas/día)",
      isPpp: false,
      isWorkingDog: false,
      insurer: "Mapfre Mascotas",
      policyNumber: "MPF-2026-88412",
      clientId: "cli1",
      lastVisit: "17 dic 2026",
      status: "En tratamiento",
      vaccineStatus: "Al día (Polivalente + Rabia oct 2026)",
      alerts: "Precaución AINEs · Sensibilidad digestiva leve; evitar antiinflamatorios sin protector gástrico.",
      behaviorNote: "Nerviosa en mesa de exploración (manejo tranquilo).",
    },
    {
      id: "pet2",
      name: "Milo",
      species: "Gato",
      breed: "Común Europeo",
      sex: "Macho",
      neutered: true,
      dob: "02 ago 2019",
      age: "7 años",
      weight: 4.8,
      chip: "941000023109442",
      passport: "",
      coatColor: "Atigrado naranja y blanco",
      habitat: "Interior estricto (Indoor · sin salida)",
      temperament: "Tranquilo",
      diet: "Pienso esterilizado adulto + comida húmeda nocturna",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli9",
      lastVisit: "16 dic 2026",
      status: "Activo",
      vaccineStatus: "Al día (Trivalente + Leucemia oct 2026)",
      alerts: "",
      behaviorNote: "",
    },
    {
      id: "pet3",
      name: "Thor",
      species: "Perro",
      breed: "Pastor Alemán",
      sex: "Macho",
      neutered: false,
      dob: "21 nov 2021",
      age: "5 años",
      weight: 34.2,
      chip: "941000024819203",
      passport: "ES2800391044",
      coatColor: "Negro y fuego",
      habitat: "Vivienda con jardín / Exterior controlado",
      temperament: "Tranquilo",
      diet: "Pienso alta energía razas grandes + condroprotector",
      isPpp: false,
      isWorkingDog: true,
      insurer: "Santalucía Mascotas",
      policyNumber: "STL-901244",
      clientId: "cli2",
      lastVisit: "17 dic 2026",
      status: "Activo",
      vaccineStatus: "Al día (Polivalente dic 2026)",
      alerts: "Control articular anual (displasia cadera preventiva).",
      behaviorNote: "Perro de rescate y detección; acostumbrado a manejo clínico.",
    },
    {
      id: "pet4",
      name: "Misu",
      species: "Gato",
      breed: "Común Europeo",
      sex: "Hembra",
      neutered: true,
      dob: "09 may 2015",
      age: "11 años",
      weight: 4.1,
      chip: "941000019384712",
      passport: "",
      coatColor: "Carey",
      habitat: "Interior estricto (Indoor · sin salida)",
      temperament: "Miedoso",
      diet: "Royal Canin Renal Feline (húmeda + seca)",
      isPpp: false,
      isWorkingDog: false,
      insurer: "Barkibu",
      policyNumber: "BKB-448210",
      clientId: "cli3",
      lastVisit: "17 dic 2026",
      status: "En tratamiento",
      vaccineStatus: "Al día",
      alerts: "Enfermedad renal crónica estadio IRIS II; dieta renal estricta.",
      behaviorNote: "Requiere transportín cubierto en sala de espera.",
    },
    {
      id: "pet5",
      name: "Canela",
      species: "Perro",
      breed: "Podenco",
      sex: "Hembra",
      neutered: true,
      dob: "11 ene 2024",
      age: "2 años",
      weight: 13.4,
      chip: "941000028101001",
      passport: "ES2800712001",
      coatColor: "Canela liso con pecho blanco",
      habitat: "Colectividad / Refugio / Residencia",
      temperament: "Miedoso",
      diet: "Pienso mantenimiento adulto protectora",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli-shelter",
      lastVisit: "15 dic 2026",
      status: "Activo",
      vaccineStatus: "Al día (Protocolo protectora)",
      alerts: "",
      behaviorNote: "",
    },
    {
      id: "pet6",
      name: "Bruma",
      species: "Gato",
      breed: "Común Europeo",
      sex: "Hembra",
      neutered: true,
      dob: "12 abr 2026",
      age: "8 meses",
      weight: 2.9,
      chip: "941000028101002",
      passport: "",
      coatColor: "Gris humo",
      habitat: "Colectividad / Refugio / Residencia",
      temperament: "Tranquilo",
      diet: "Pienso gatito crecimiento",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli-shelter",
      lastVisit: "15 dic 2026",
      status: "Activo",
      vaccineStatus: "Trivalente felina dic 2026",
      alerts: "",
      behaviorNote: "",
    },
    {
      id: "pet7",
      name: "Duke",
      species: "Perro",
      breed: "Mestizo",
      sex: "Macho",
      neutered: true,
      dob: "04 feb 2020",
      age: "6 años",
      weight: 24.0,
      chip: "941000028101003",
      passport: "ES2800712003",
      coatColor: "Marrón atigrado",
      habitat: "Colectividad / Refugio / Residencia",
      temperament: "Reactivo",
      diet: "Pienso adulto razas medianas",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli-shelter",
      lastVisit: "11 dic 2026",
      status: "En tratamiento",
      vaccineStatus: "Al día",
      alerts: "Pendiente revisión post-esterilización.",
      behaviorNote: "Reactivo con otros machos en sala de espera.",
    },
    {
      id: "pet8",
      name: "Simba",
      species: "Gato",
      breed: "Maine Coon",
      sex: "Macho",
      neutered: true,
      dob: "27 sep 2022",
      age: "4 años",
      weight: 7.8,
      chip: "941000025512398",
      passport: "ES2800511092",
      coatColor: "Tabby marrón clásico",
      habitat: "Interior estricto (Indoor · sin salida)",
      temperament: "Tranquilo",
      diet: "Pienso Maine Coon adulto + control cardiológico",
      isPpp: false,
      isWorkingDog: false,
      insurer: "Adeslas Mascotas",
      policyNumber: "ADE-772190",
      clientId: "cli5",
      lastVisit: "17 dic 2026",
      status: "En tratamiento",
      vaccineStatus: "Al día",
      alerts: "Soplo sistólico grado II; revisión cardiológica semestral.",
      behaviorNote: "",
    },
    {
      id: "pet9",
      name: "Bimba",
      species: "Perro",
      breed: "Beagle",
      sex: "Hembra",
      neutered: true,
      dob: "15 abr 2020",
      age: "6 años",
      weight: 12.8,
      chip: "941000020114893",
      passport: "",
      coatColor: "Tricolor (negro, blanco y fuego)",
      habitat: "Interior / Piso · Actividad moderada",
      temperament: "Tranquilo",
      diet: "Pienso light control de peso",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli4",
      lastVisit: "14 dic 2026",
      status: "Activo",
      vaccineStatus: "Al día",
      alerts: "",
      behaviorNote: "",
    },
    {
      id: "pet10",
      name: "Nala",
      species: "Gato",
      breed: "Siamés",
      sex: "Hembra",
      neutered: true,
      dob: "18 jun 2018",
      age: "8 años",
      weight: 3.6,
      chip: "941000020192837",
      passport: "",
      coatColor: "Seal point crema y marrón oscuro",
      habitat: "Interior estricto (Indoor · sin salida)",
      temperament: "Nervioso",
      diet: "Pienso dental felino",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli6",
      lastVisit: "17 dic 2026",
      status: "Activo",
      vaccineStatus: "Al día",
      alerts: "",
      behaviorNote: "",
    },
    {
      id: "pet11",
      name: "Coco",
      species: "Perro",
      breed: "Bichón Maltés",
      sex: "Macho",
      neutered: true,
      dob: "04 dic 2020",
      age: "6 años",
      weight: 5.4,
      chip: "941000021938475",
      passport: "",
      coatColor: "Blanco puro",
      habitat: "Interior / Piso · Actividad baja",
      temperament: "Tranquilo",
      diet: "Pienso razas mini hipoalergénico",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli7",
      lastVisit: "17 dic 2026",
      status: "Activo",
      vaccineStatus: "Al día",
      alerts: "",
      behaviorNote: "",
    },
    {
      id: "pet12",
      name: "Otto",
      species: "Perro",
      breed: "Schnauzer",
      sex: "Macho",
      neutered: true,
      dob: "19 jul 2019",
      age: "7 años",
      weight: 8.4,
      chip: "941000022233445",
      passport: "ES2800604421",
      coatColor: "Sal y pimienta",
      habitat: "Interior / Piso · Actividad moderada",
      temperament: "Tranquilo",
      diet: "Pienso adulto razas pequeñas",
      isPpp: false,
      isWorkingDog: false,
      insurer: "Kalibo",
      policyNumber: "KLB-31098",
      clientId: "cli8",
      lastVisit: "14 dic 2026",
      status: "Activo",
      vaccineStatus: "Al día",
      alerts: "Limpieza bucal bajo anestesia inhalatoria programada (23 dic).",
      behaviorNote: "",
    },
    {
      id: "pet13",
      name: "Copito",
      species: "Conejo",
      breed: "Belier (Lop)",
      sex: "Macho",
      neutered: true,
      dob: "19 jul 2024",
      age: "2 años",
      weight: 1.9,
      chip: "941000029004512",
      passport: "",
      coatColor: "Blanco con orejas grises",
      habitat: "Interior estricto (Indoor · sin salida)",
      temperament: "Tranquilo",
      diet: "Heno timothy ad libitum + verduras frescas + pellets",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli6",
      lastVisit: "04 dic 2026",
      status: "Activo",
      vaccineStatus: "Mixomatosis + RHDV2 al día",
      alerts: "",
      behaviorNote: "",
    },
    {
      id: "pet14",
      name: "Toby",
      species: "Gato",
      breed: "Persa",
      sex: "Macho",
      neutered: true,
      dob: "12 oct 2011",
      age: "15 años",
      weight: 3.9,
      chip: "941000011204982",
      passport: "",
      coatColor: "Crema pelo largo",
      habitat: "Interior estricto (Indoor · sin salida)",
      temperament: "Tranquilo",
      diet: "Dieta senior húmeda",
      isPpp: false,
      isWorkingDog: false,
      insurer: "",
      policyNumber: "",
      clientId: "cli7",
      lastVisit: "03 oct 2026",
      status: "Baja",
      exitReason: "Fallecido",
      exitDate: "2026-10-03",
      vaccineStatus: "Histórico cerrado",
      alerts: "Paciente dado de baja del censo activo.",
      behaviorNote: "",
    },
  ],
  appointments: [
    {
      id: "C-2026-1139",
      date: "2026-12-14",
      time: "10:00",
      duration: 30,
      petId: "pet9",
      clientId: "cli4",
      type: "Revisión de seguimiento",
      reason: "Revisión dermatológica estacional (seguimiento de dermatitis)",
      vet: "Dra. Marta Gómez",
      room: "Consulta 1",
      status: "Inasistencia",
      notes: "El propietario no acude ni avisa. Pendiente de contactar para reprogramar.",
      reminder: "WhatsApp OK · 13 dic 17:00",
      followupId: "FU-2026-004",
    },
    {
      id: "C-2026-1140",
      date: "2026-12-17",
      time: "09:00",
      duration: 30,
      petId: "pet3",
      clientId: "cli2",
      type: "Vacunación y desparasitación",
      reason: "Vacunación anual polivalente y exploración general",
      vet: "Dra. Marta Gómez",
      room: "Consulta 1",
      status: "Finalizada",
      notes: "Sin reacciones adversas previas. Próxima dosis en 12 meses.",
      reminder: "WhatsApp OK · 16 dic 17:30",
      followupId: "FU-2026-006",
    },
    {
      id: "C-2026-1141",
      date: "2026-12-17",
      time: "09:30",
      duration: 30,
      petId: "pet4",
      clientId: "cli3",
      type: "Revisión de seguimiento",
      reason: "Control renal y extracción sanguínea (SDMA + Creatinina)",
      vet: "Dra. Elena Pastor",
      room: "Consulta 2",
      status: "Finalizada",
      notes: "Dieta renal prescrita. Revisar creatinina en resultados.",
      reminder: "WhatsApp OK · 16 dic 17:45",
      followupId: "FU-2026-002",
    },
    {
      id: "C-2026-1142",
      date: "2026-12-17",
      time: "10:00",
      duration: 30,
      petId: "pet1",
      clientId: "cli1",
      type: "Consulta general / Traumatología",
      reason: "Cojera intermitente en extremidad posterior derecha desde hace 48 h y ligera apatía",
      vet: "Dra. Marta Gómez",
      room: "Consulta 1",
      status: "En consulta",
      notes: "El propietario confirma asistencia por WhatsApp. Solicita valorar radiografía de rodilla si procede.",
      reminder: "WhatsApp OK · 16 dic 18:00",
    },
    {
      id: "C-2026-1143",
      date: "2026-12-17",
      time: "10:30",
      duration: 15,
      petId: "pet11",
      clientId: "cli7",
      type: "Revisión de seguimiento",
      reason: "Retirada de puntos postoperatorio y cura",
      vet: "Laura Navarro (ATV)",
      room: "Sala de Curas",
      status: "En espera",
      notes: "Castración realizada hace 10 días. Buena cicatrización.",
      reminder: "SMS OK · 16 dic 18:10",
      followupId: "FU-2026-008",
    },
    {
      id: "C-2026-1144",
      date: "2026-12-17",
      time: "11:00",
      duration: 45,
      petId: "pet8",
      clientId: "cli5",
      type: "Consulta general / Traumatología",
      reason: "Ecografía abdominal por episodios de vómitos",
      vet: "Dra. Elena Pastor",
      room: "Consulta 2",
      status: "En espera",
      notes: "Ayuno de 8 horas confirmado telefónicamente por la propietaria.",
      reminder: "Teléfono OK · 16 dic 19:00",
    },
    {
      id: "C-2026-1145",
      date: "2026-12-17",
      time: "11:45",
      duration: 30,
      petId: "pet5",
      clientId: "cli-shelter",
      type: "Revisión de seguimiento",
      reason: "Control post-esterilización y revisión microchip",
      vet: "Dr. Alejandro Vidal",
      room: "Consulta 1",
      status: "Confirmada",
      notes: "Acude Elena en representación de Protectora Huellas del Sur.",
      reminder: "Email OK · 16 dic 16:00",
      followupId: "FU-2026-009",
    },
    {
      id: "C-2026-1146",
      date: "2026-12-17",
      time: "12:30",
      duration: 30,
      petId: "pet10",
      clientId: "cli6",
      type: "Revisión de seguimiento",
      reason: "Revisión dental y valoración de sarro",
      vet: "Dra. Elena Pastor",
      room: "Consulta 2",
      status: "Confirmada",
      notes: "Posible presupuesto de limpieza bajo sedación.",
      reminder: "WhatsApp OK · 17 dic 09:40",
    },
    {
      id: "C-2026-1147",
      date: "2026-12-17",
      time: "13:15",
      duration: 15,
      petId: "pet13",
      clientId: "cli6",
      type: "Revisión de seguimiento",
      reason: "Corte de incisivos y control de peso",
      vet: "Laura Navarro (ATV)",
      room: "Sala de Curas",
      status: "Programada",
      notes: "Revisión trimestral de dentición.",
      reminder: "Pendiente",
    },
    {
      id: "C-2026-1148",
      date: "2026-12-17",
      time: "16:30",
      duration: 30,
      petId: "pet9",
      clientId: "cli4",
      type: "Consulta general / Traumatología",
      reason: "Revisión dermatológica estacional",
      vet: "Dra. Marta Gómez",
      room: "Consulta 1",
      status: "Cancelada",
      notes: "Cancelada por la propietaria; reprogramar la próxima semana.",
      reminder: "WhatsApp · Cancelada",
      followupId: "FU-2026-004",
    },
    {
      id: "C-2026-1149",
      date: "2026-12-18",
      time: "09:30",
      duration: 60,
      petId: "pet6",
      clientId: "cli-shelter",
      type: "Cirugía programada",
      reason: "Esterilización lote 4 (Bruma y Canela)",
      vet: "Dr. Alejandro Vidal",
      room: "Quirófano",
      status: "Programada",
      notes: "Convenio Protectora Huellas del Sur.",
      reminder: "Email OK",
    },
    {
      id: "C-2026-1150",
      date: "2026-12-22",
      time: "11:30",
      duration: 30,
      petId: "pet12",
      clientId: "cli8",
      type: "Revisión de seguimiento",
      reason: "Analítica preoperatoria para limpieza bucal",
      vet: "Laura Navarro (ATV)",
      room: "Sala de Curas",
      status: "Confirmada",
      notes: "Ayuno de 12 h antes de la extracción.",
      reminder: "WhatsApp OK",
      followupId: "FU-2026-003",
    },
    {
      id: "C-2026-1151",
      date: "2026-12-23",
      time: "09:00",
      duration: 60,
      petId: "pet12",
      clientId: "cli8",
      type: "Cirugía programada",
      reason: "Limpieza bucal con ultrasonidos",
      vet: "Dr. Alejandro Vidal",
      room: "Quirófano",
      status: "Programada",
      notes: "Quirófano reservado · Anestesia inhalatoria.",
      reminder: "Pendiente",
    },
    {
      id: "C-2026-1152",
      date: "2026-12-24",
      time: "10:30",
      duration: 30,
      petId: "pet1",
      clientId: "cli1",
      type: "Revisión de seguimiento",
      reason: "Revisión traumatológica de rodilla derecha",
      vet: "Dra. Marta Gómez",
      room: "Consulta 1",
      status: "Programada",
      notes: "Seguimiento tras 7 días de reposo relativo.",
      reminder: "Pendiente",
      followupId: "FU-2026-001",
    },
  ],
  visits: [
    {
      id: "V-2026-0413",
      appointmentId: "C-2026-1142",
      followupId: "FU-2026-001",
      petId: "pet1",
      clientId: "cli1",
      payerClientId: "cli1",
      date: "17 dic 2026",
      time: "10:00",
      type: "Consulta general / Traumatología",
      vet: "Dra. Marta Gómez",
      status: "En consulta",
      weight: "18,4",
      temp: "38,7",
      hr: "104",
      rr: "24",
      trc: "< 2 s",
      mucosa: "Rosadas",
      reason: "Cojera intermitente en extremidad posterior derecha desde hace 48 h y ligera apatía.",
      anamnesis: "Tras carrera en el parque hace dos días comenzó con cojera en frío de EPD. Come y bebe con normalidad. Sin vómitos ni diarrea. Sin medicación previa.",
      exam: "Alerta. Auscultación cardiopulmonar normal. Abdomen blando no doloroso. Dolor leve a extensión rodilla derecha; prueba de cajón negativa. Sin crepitación.",
      diagnosis: "Distensión ligamentosa leve en rodilla derecha (sin rotura de LCA en estudio radiográfico). Descartada displasia aguda ni fractura.",
      clinicMed: "Medetomidina 1 mg/ml (0,3 ml IM · Lote DC-4410A) + Atipamezol",
      nextReview: "Revisión traumatológica (24 dic 2026 · 10:30)",
      rxText: "1. Reposo relativo y paseos cortos con correa durante 10 días.\n2. Omeprazol 20 mg: 1 cápsula cada 24 h durante 10 días (Vía oral · Protección gástrica).\n3. Condroprotector articular: 1 comprimido cada 24 h durante 30 días (Vía oral).",
      prescriptions: [
        { id: "rx1", med: "Omeprazol 20 mg cápsulas", dose: "1 cápsula", freq: "cada 24 h", days: "10 días", route: "Vía oral", notes: "Protección gástrica · En ayunas", issued: false },
        { id: "rx2", med: "Condroprotector articular", dose: "1 comprimido", freq: "cada 24 h", days: "30 días", route: "Vía oral", notes: "Con comida", issued: false },
      ],
      tests: [
        { id: "t1", name: "Radiografía cadera y rodilla EPD (2 proyecciones)", kind: "Imagen · DICOM", date: "17 dic 2026 · 10:18", status: "Informada", summary: "Sin rotura de LCA ni signos de fractura. Ligero derrame articular." },
        { id: "t2", name: "Panel bioquímico básico + Hemograma", kind: "Analítica · Interno", date: "17 dic 2026 · 10:12", status: "Completada", summary: "ALT 42 U/L · CREA 0,9 mg/dL · HCT 46% · Leucocitos en rango." },
        { id: "t3", name: "Test rápido Leishmania infantum", kind: "Serología · Test rápido", date: "17 dic 2026 · 10:10", status: "Completada", summary: "Resultado negativo." },
      ],
      concepts: [
        { id: "con1", kind: "Servicio", name: "Consulta clínica general", qty: 1, unitPrice: 38.0, iva: 21, refId: null },
        { id: "con2", kind: "Servicio", name: "Radiografía digital (2 proyecciones)", qty: 1, unitPrice: 65.0, iva: 21, refId: null },
        { id: "con3", kind: "Medicamento", name: "Medetomidina 1 mg/ml (dosis sedación)", qty: 1, unitPrice: 18.5, iva: 10, refId: "med1" },
        { id: "con4", kind: "Medicamento", name: "Omeprazol 20 mg (aplicación / pauta inicial)", qty: 1, unitPrice: 9.8, iva: 10, refId: "med11" },
      ],
      invoiceId: "F-2026-1042",
      billingStatus: "Pendiente",
      total: 131.3,
    },
    {
      id: "V-2026-0311",
      petId: "pet1",
      clientId: "cli1",
      payerClientId: "cli1",
      date: "08 oct 2026",
      time: "17:15",
      type: "Vacunación y desparasitación",
      vet: "Dra. Elena Pastor",
      status: "Finalizada",
      weight: "18,1",
      temp: "38,5",
      reason: "Revacunación anual polivalente + rabia y desparasitación interna.",
      diagnosis: "Exploración física normal. Apta para vacunación anual.",
      rxText: "Nobivac DHPPi + RL (Lote A482B1) · Milbemax perros 1 comp.",
      testsSummary: "Sin pruebas complementarias",
      billingStatus: "Cobrada",
      total: 62.0,
    },
    {
      id: "V-2026-0194",
      petId: "pet1",
      clientId: "cli1",
      payerClientId: "cli1",
      date: "14 jun 2026",
      time: "20:40",
      type: "Urgencia",
      vet: "Dr. Alejandro Vidal",
      status: "Finalizada",
      weight: "17,9",
      temp: "39,1",
      reason: "Vómitos agudos tras ingesta de restos orgánicos en parque.",
      diagnosis: "Gastroenteritis aguda leve sin signos de obstrucción ni cuerpo extraño.",
      rxText: "Maropitant 1 mg/kg SC en clínica · Dieta blanda 72 h · Omeprazol 20 mg.",
      testsSummary: "Ecografía abdominal rápida · Rx simple abdomen",
      billingStatus: "Cobrada",
      total: 118.5,
    },
    {
      id: "V-2025-0882",
      petId: "pet1",
      clientId: "cli1",
      payerClientId: "cli1",
      date: "22 nov 2025",
      time: "10:00",
      type: "Revisión de seguimiento",
      vet: "Dra. Marta Gómez",
      status: "Finalizada",
      weight: "18,0",
      temp: "38,4",
      reason: "Control dermatológico por prurito estacional leve en zona abdominal.",
      diagnosis: "Dermatitis alérgica estacional controlada.",
      rxText: "Champú Douxo S3 Pyo 2 baños/semana · Ácidos grasos Omega-3.",
      testsSummary: "Raspado cutáneo negativo",
      billingStatus: "Cobrada",
      total: 48.0,
    },
    {
      id: "V-2024-0510",
      petId: "pet1",
      clientId: "cli1",
      payerClientId: "cli1",
      date: "11 abr 2024",
      time: "09:30",
      type: "Cirugía programada",
      vet: "Dr. Alejandro Vidal",
      status: "Finalizada",
      weight: "17,2",
      temp: "38,3",
      reason: "Ovariohisterectomía programada.",
      diagnosis: "Procedimiento quirúrgico sin incidencias. Recuperación anestésica óptima.",
      rxText: "Amoxicilina/Clavulánico 7 días · Revisión y retirada de puntos a los 10 días.",
      testsSummary: "Analítica prequirúrgica completa (en rango)",
      billingStatus: "Cobrada",
      total: 245.0,
    },
  ],
  followups: [
    {
      id: "FU-2026-001",
      petId: "pet1",
      title: "Cojera de rodilla derecha",
      vet: "Dra. Marta Gómez",
      start: "2026-12-17",
      due: "2026-12-24",
      notes: "Reposo relativo 10 días, omeprazol y condroprotector. Revisar la evolución de la cojera y la tolerancia al tratamiento.",
      status: "En seguimiento",
      events: [
        { id: "ev-fu-001-1", type: "Inicio", at: "2026-12-17T10:20:00", by: "Dra. Marta Gómez", text: "Seguimiento iniciado tras la consulta por cojera intermitente en la extremidad posterior derecha.", visitId: "V-2026-0413" },
        { id: "ev-fu-001-2", type: "Cita", at: "2026-12-17T10:25:00", by: "Carmen Ruiz", text: "Cita de revisión programada para el 24 dic 2026 a las 10:30 con Dra. Marta Gómez.", appointmentId: "C-2026-1152" },
      ],
    },
    {
      id: "FU-2026-002",
      petId: "pet4",
      title: "Control renal y dieta",
      vet: "Dra. Elena Pastor",
      start: "2026-12-17",
      due: "2026-12-27",
      notes: "Vigilar creatinina y tolerancia a la dieta renal. Llamar antes del 27 dic para valorar una nueva analítica.",
      status: "En seguimiento",
      taskId: "T-2026-004",
      events: [
        { id: "ev-fu-002-1", type: "Inicio", at: "2026-12-17T09:50:00", by: "Dra. Elena Pastor", text: "Seguimiento iniciado tras el control renal y la extracción de analítica (SDMA y creatinina).", appointmentId: "C-2026-1141" },
        { id: "ev-fu-002-2", type: "Nota", at: "2026-12-17T09:55:00", by: "Carmen Ruiz", text: "Pendiente de concretar la cita de revisión con la propietaria." },
      ],
    },
    {
      id: "FU-2026-003",
      petId: "pet12",
      title: "Analítica preoperatoria antes de limpieza bucal",
      vet: "Dra. Elena Pastor",
      start: "2026-12-14",
      due: "2026-12-19",
      notes: "Analítica preoperatoria antes de la limpieza bucal del 23 dic. La cita de analítica quedó el 22 dic: revisar si conviene adelantarla.",
      status: "En seguimiento",
      events: [
        { id: "ev-fu-003-1", type: "Inicio", at: "2026-12-14T12:10:00", by: "Dra. Elena Pastor", text: "Seguimiento preoperatorio iniciado tras la valoración de la boca y la solicitud de analítica." },
        { id: "ev-fu-003-2", type: "Cita", at: "2026-12-15T09:30:00", by: "Carmen Ruiz", text: "Cita vinculada el 22 dic a las 11:30 para analítica preoperatoria, posterior a la fecha prevista (19 dic).", appointmentId: "C-2026-1150" },
      ],
    },
    {
      id: "FU-2026-004",
      petId: "pet9",
      title: "Dermatitis alérgica estacional",
      vet: "Dra. Marta Gómez",
      start: "2026-12-01",
      due: "2026-12-15",
      notes: "Revisión de dermatitis estacional. La cita del 14 dic quedó en inasistencia y la del 17 dic fue cancelada; contactar para reprogramar.",
      status: "En seguimiento",
      taskId: "T-2026-008",
      events: [
        { id: "ev-fu-004-1", type: "Inicio", at: "2026-12-01T10:15:00", by: "Dra. Marta Gómez", text: "Seguimiento iniciado por dermatitis alérgica estacional; pauta de champú y omega-3." },
        { id: "ev-fu-004-2", type: "Inasistencia", at: "2026-12-14T10:30:00", by: "Carmen Ruiz", text: "El propietario no acude a la cita de revisión ni avisa. Pendiente de llamar para reprogramar.", appointmentId: "C-2026-1139" },
        { id: "ev-fu-004-3", type: "Cancelación", at: "2026-12-16T17:20:00", by: "Carmen Ruiz", text: "La propietaria cancela la cita del 17 dic; queda pendiente una nueva reserva.", appointmentId: "C-2026-1148" },
      ],
    },
    {
      id: "FU-2026-005",
      petId: "pet8",
      title: "Estudio de vómitos intermitentes",
      vet: "Dra. Elena Pastor",
      start: "2026-12-16",
      due: "",
      notes: "Pendiente de completar la ecografía abdominal. Concretar la fecha de revisión según el resultado.",
      status: "En seguimiento",
      events: [
        { id: "ev-fu-005-1", type: "Inicio", at: "2026-12-16T18:10:00", by: "Dra. Elena Pastor", text: "Seguimiento iniciado a la espera de la ecografía abdominal por vómitos intermitentes." },
      ],
    },
    {
      id: "FU-2026-006",
      petId: "pet3",
      title: "Vacunación anual y control articular",
      vet: "Dra. Marta Gómez",
      start: "2026-12-01",
      due: "2026-12-17",
      notes: "Vacunación anual polivalente y revisión articular. Alta tras exploración normal sin reacciones adversas.",
      status: "Alta médica",
      closedAt: "2026-12-17T09:15:00",
      closedBy: "Dra. Marta Gómez",
      closeReason: "",
      events: [
        { id: "ev-fu-006-1", type: "Inicio", at: "2026-12-01T09:40:00", by: "Dra. Marta Gómez", text: "Seguimiento iniciado para la vacunación anual y el control articular anual." },
        { id: "ev-fu-006-2", type: "Alta médica", at: "2026-12-17T09:15:00", by: "Dra. Marta Gómez", text: "Vacunación administrada sin reacciones y exploración normal. Alta médica del seguimiento.", appointmentId: "C-2026-1140" },
      ],
    },
    {
      id: "FU-2026-007",
      petId: "pet13",
      title: "Control de peso y dentición",
      vet: "Laura Navarro (ATV)",
      start: "2026-11-20",
      due: "2026-12-05",
      notes: "Revisión trimestral de dentición y control de peso. El propietario no responde a las llamadas.",
      status: "Cerrado sin alta",
      closedAt: "2026-12-08T12:30:00",
      closedBy: "Carmen Ruiz",
      closeReason: "El propietario no acude a las revisiones ni responde a las llamadas; se cierra el seguimiento sin alta médica.",
      events: [
        { id: "ev-fu-007-1", type: "Inicio", at: "2026-11-20T12:00:00", by: "Laura Navarro (ATV)", text: "Seguimiento iniciado para la revisión trimestral de dentición y el control de peso." },
        { id: "ev-fu-007-2", type: "Llamada", at: "2026-12-04T10:10:00", by: "Carmen Ruiz", text: "Llamada al propietario sin respuesta para confirmar la revisión." },
        { id: "ev-fu-007-3", type: "Cierre sin alta", at: "2026-12-08T12:30:00", by: "Carmen Ruiz", text: "El propietario no acude a las revisiones ni responde a las llamadas; se cierra el seguimiento sin alta médica." },
      ],
    },
    {
      id: "FU-2026-008",
      petId: "pet11",
      title: "Cura postoperatoria de castración",
      vet: "Laura Navarro (ATV)",
      start: "2026-12-07",
      due: "2026-12-17",
      notes: "Revisión de la herida quirúrgica y retirada de puntos. Cita de hoy a las 10:30.",
      status: "En seguimiento",
      events: [
        { id: "ev-fu-008-1", type: "Inicio", at: "2026-12-07T12:20:00", by: "Laura Navarro (ATV)", text: "Seguimiento iniciado tras la castración; curas diarias y retirada de puntos en 10 días." },
        { id: "ev-fu-008-2", type: "Cita", at: "2026-12-10T09:05:00", by: "Carmen Ruiz", text: "Cita de retirada de puntos programada para el 17 dic a las 10:30.", appointmentId: "C-2026-1143" },
      ],
    },
    {
      id: "FU-2026-009",
      petId: "pet5",
      title: "Control post-esterilización y microchip",
      vet: "Dr. Alejandro Vidal",
      start: "2026-12-07",
      due: "2026-12-17",
      notes: "Revisión de la herida quirúrgica y comprobación del microchip. Cita confirmada para hoy a las 11:45.",
      status: "En seguimiento",
      events: [
        { id: "ev-fu-009-1", type: "Inicio", at: "2026-12-07T13:00:00", by: "Dr. Alejandro Vidal", text: "Seguimiento iniciado tras la esterilización en el convenio con la protectora." },
        { id: "ev-fu-009-2", type: "Cita", at: "2026-12-09T11:20:00", by: "Carmen Ruiz", text: "Cita de control vinculada y confirmada para el 17 dic a las 11:45.", appointmentId: "C-2026-1145" },
      ],
    },
  ],
  vaccines: [
    { petId: "pet1", name: "Nobivac DHPPi + RL (Polivalente + Rabia)", date: "08 oct 2026", next: "08 oct 2027", batch: "A482B1", vet: "Dra. Elena Pastor", status: "Vigente" },
    { petId: "pet1", name: "Milbemax perros (Desparasitación interna)", date: "08 oct 2026", next: "08 ene 2027", batch: "MB-2091", vet: "Dra. Elena Pastor", status: "Próxima" },
    { petId: "pet1", name: "Bordetella bronchiseptica (Intranasal)", date: "14 jun 2026", next: "14 jun 2027", batch: "KC-1190A", vet: "Dra. Marta Gómez", status: "Vigente" },
    { petId: "pet1", name: "Simparica Trio (Antiparasitario interno/externo)", date: "01 dic 2026", next: "01 ene 2027", batch: "ST-9021P", vet: "Laura Navarro (ATV)", status: "Vigente" },
  ],
  medications: [
    { id: "med1", regNumber: "2070 ESP", name: "Medetomidina 1 mg/ml", active: "Hidrocloruro de medetomidina", presentation: "Solución inyectable · Vial 10 ml", type: "Otros controles especiales", subtype: "Sedante α2-agonista", lab: "Dechra Veterinary", batch: "DC-4410A", expiry: "22 mar 2027", cost: 11.2, pvp: 18.5, iva: 10, stock: 4, minStock: 3, status: "Vigente", location: "Armario de seguridad (bajo llave)", controlNote: "Uso exclusivo facultativo en Consulta / Visita. Registro de dosis y control especial." },
    { id: "med2", regNumber: "2409 ESP", name: "Propofol 10 mg/ml", active: "Propofol", presentation: "Emulsión inyectable · Ampolla 20 ml", type: "Otros controles especiales", subtype: "Anestésico general IV", lab: "B. Braun VetCare", batch: "BB-8921K", expiry: "18 ene 2027", cost: 8.9, pvp: 16.0, iva: 10, stock: 6, minStock: 5, status: "Próx. caducidad", location: "Armario seguridad · Quirófano", controlNote: "Uso exclusivo facultativo en Consulta / Quirófano; control especial y desecho de restos." },
    { id: "med3", regNumber: "1768 ESP", name: "Pentobarbital sódico 200 mg/ml", active: "Pentobarbital sódico", presentation: "Solución inyectable · Vial 100 ml", type: "Estupefaciente", subtype: "Eutanásico / Estupefaciente", lab: "Fatro Ibérica", batch: "FT-1029E", expiry: "10 sep 2027", cost: 24.0, pvp: 42.0, iva: 10, stock: 2, minStock: 2, status: "Stock bajo", location: "Caja fuerte · Libro oficial", controlNote: "Estupefaciente; control obligatorio en libro oficial y aplicación exclusiva por veterinario." },
    { id: "med15", regNumber: "2475 ESP", name: "Metadona 10 mg/ml (Semfortan)", active: "Hidrocloruro de metadona", presentation: "Solución inyectable · Vial 10 ml", type: "Estupefaciente", subtype: "Analgésico opioide", lab: "Dechra Veterinary", batch: "DC-7814M", expiry: "14 ago 2027", cost: 19.5, pvp: 32.0, iva: 10, stock: 3, minStock: 2, status: "Vigente", location: "Caja fuerte · Libro oficial", controlNote: "Estupefaciente; registro de cada dosis en libro oficial de contabilidad de estupefacientes." },
    { id: "med14", regNumber: "1942 ESP", name: "Diazepam 5 mg/ml", active: "Diazepam", presentation: "Solución inyectable · Ampollas 2 ml (Caja 10)", type: "Psicótropo", subtype: "Benzodiazepina", lab: "B. Braun VetCare", batch: "BB-5102D", expiry: "10 nov 2027", cost: 7.4, pvp: 14.5, iva: 10, stock: 5, minStock: 3, status: "Vigente", location: "Armario de seguridad · Psicótropos", controlNote: "Sustancia psicotrópica; custodia bajo llave y registro de administración clínica." },
    { id: "med4", regNumber: "2815 ESP", name: "Amoxicilina + Ác. Clavulánico 250 mg", active: "Amoxicilina + Ácido clavulánico", presentation: "Comprimidos · Caja 100 ud.", type: "Antibiótico", subtype: "Betalactámico amplio espectro", lab: "Zoetis", batch: "ZT-7721B", expiry: "14 ago 2027", cost: 18.5, pvp: 28.0, iva: 10, stock: 14, minStock: 5, status: "Vigente", location: "Dispensario · Estantería A2", controlNote: "Aplicación en consulta y prescripción con receta veterinaria (PRESVET)." },
    { id: "med5", regNumber: "2890 ESP", name: "Marbofloxacino 20 mg", active: "Marbofloxacino", presentation: "Comprimidos · Caja 20 ud.", type: "Antibiótico", subtype: "Fluoroquinolona", lab: "Vetoquinol", batch: "VQ-3104M", expiry: "29 ene 2027", cost: 14.2, pvp: 22.5, iva: 10, stock: 3, minStock: 4, status: "Próx. caducidad", location: "Dispensario · Estantería A2", controlNote: "Uso restringido Cat. B (antibiograma obligatorio)." },
    { id: "med6", regNumber: "3112 ESP", name: "Doxiciclina 100 mg", active: "Doxiciclina", presentation: "Comprimidos · Caja 30 ud.", type: "Antibiótico", subtype: "Tetraciclina", lab: "Karizoo", batch: "KZ-5508D", expiry: "05 nov 2027", cost: 9.8, pvp: 16.4, iva: 10, stock: 11, minStock: 4, status: "Vigente", location: "Dispensario · Estantería A3", controlNote: "Aplicación clínica / receta veterinaria (PRESVET)." },
    { id: "med7", regNumber: "EU/2/06/065/001", name: "Cefovecina 80 mg/ml (Convenia)", active: "Cefovecina sódica", presentation: "Polvo y disolvente · Vial 10 ml", type: "Antibiótico", subtype: "Cefalosporina 3ª gen.", lab: "Zoetis", batch: "ZT-9902C", expiry: "12 jun 2027", cost: 48.0, pvp: 74.0, iva: 10, stock: 0, minStock: 3, status: "Agotado", location: "Nevera 2–8 °C · Estante 1", controlNote: "Refrigerado tras reconstitución (28 días). Reponer antes del lunes." },
    { id: "med8", regNumber: "EU/2/97/004/003", name: "Meloxicam 1,5 mg/ml (Metacam)", active: "Meloxicam", presentation: "Suspensión oral · Frasco 15 ml", type: "Ordinario", subtype: "AINE", lab: "Boehringer Ingelheim", batch: "BI-6412M", expiry: "19 oct 2027", cost: 8.6, pvp: 14.6, iva: 10, stock: 18, minStock: 6, status: "Vigente", location: "Dispensario · Estantería B1", controlNote: "Aplicación en consulta y pauta bajo prescripción." },
    { id: "med9", regNumber: "EU/2/06/062/005", name: "Maropitant 10 mg/ml (Cerenia)", active: "Maropitant", presentation: "Solución inyectable · Vial 20 ml", type: "Ordinario", subtype: "Antiemético NK1", lab: "Zoetis", batch: "ZT-4019R", expiry: "30 may 2027", cost: 26.0, pvp: 38.0, iva: 10, stock: 7, minStock: 3, status: "Vigente", location: "Consulta 1 · Cajón medicación", controlNote: "Preferible refrigerado. Aplicación SC/IV en consulta." },
    { id: "med10", regNumber: "EU/2/19/243/004", name: "Sarolaner + Moxidectina (Simparica Trio)", active: "Sarolaner + Moxidectina + Pirantel", presentation: "Comprimidos masticables 10–20 kg", type: "Ordinario", subtype: "Antiparasitario CIMAVet", lab: "Zoetis", batch: "ST-9021P", expiry: "11 jul 2027", cost: 11.4, pvp: 18.9, iva: 10, stock: 24, minStock: 8, status: "Vigente", location: "Dispensario · Estantería C1", controlNote: "Antiparasitario con registro CIMAVet · Aplicación en consulta." },
    { id: "med11", regNumber: "3456 ESP", name: "Omeprazol 20 mg", active: "Omeprazol", presentation: "Cápsulas gastrorresistentes · Caja 28 ud.", type: "Ordinario", subtype: "Protector gástrico", lab: "MSD Animal Health", batch: "MS-2201G", expiry: "20 dic 2027", cost: 5.2, pvp: 9.8, iva: 10, stock: 9, minStock: 4, status: "Vigente", location: "Dispensario · Estantería B3", controlNote: "Aplicación en consulta y protección gástrica." },
    { id: "med12", regNumber: "2385 ESP", name: "Seresto Collar Perro > 8 kg", active: "Imidacloprid + Flumetrina", presentation: "Collar antiparasitario · 70 cm", type: "Ordinario", subtype: "Antiparasitario CIMAVet", lab: "Elanco", batch: "EL-4910S", expiry: "30 sep 2027", cost: 24.9, pvp: 39.95, iva: 10, stock: 14, minStock: 5, status: "Vigente", location: "Dispensario · Estantería C2", controlNote: "Medicamento veterinario registrado en CIMAVet (IVA 10%)." },
    { id: "med13", regNumber: "1521 ESP", name: "Advantix Pipetas 10–25 kg", active: "Imidacloprid + Permetrina", presentation: "Solución spot-on · Caja 4 pipetas", type: "Ordinario", subtype: "Antiparasitario CIMAVet", lab: "Elanco", batch: "EL-3028A", expiry: "15 ago 2027", cost: 18.2, pvp: 29.9, iva: 10, stock: 7, minStock: 4, status: "Vigente", location: "Dispensario · Estantería C2", controlNote: "Medicamento veterinario registrado en CIMAVet (IVA 10%). Tóxico en gatos." },
    { id: "med16", regNumber: "EU/2/13/151/001", name: "Nobivac DHPPi + L4 (Polivalente canina)", active: "Moquillo, Adenovirus, Parvovirus, Parainfluenza + L4", presentation: "Liofilizado + disolvente · Caja 25 dosis", type: "Ordinario", subtype: "Vacuna biológica CIMAVet", lab: "MSD Animal Health", batch: "NB-4821A", expiry: "30 sep 2027", cost: 9.2, pvp: 28.0, iva: 10, stock: 28, minStock: 10, status: "Vigente", location: "Nevera 2–8 °C · Estante 2", controlNote: "Vacuna biológica refrigerada. Registro de lote obligatorio en cartilla/pasaporte." },
    { id: "med17", regNumber: "EU/2/04/052/001", name: "Purevax RCP (Trivalente felina)", active: "Rinotraqueítis, Calicivirus y Panleucopenia felina", presentation: "Liofilizado + disolvente · Caja 20 dosis", type: "Ordinario", subtype: "Vacuna biológica CIMAVet", lab: "Boehringer Ingelheim", batch: "PV-9104F", expiry: "15 oct 2027", cost: 8.8, pvp: 26.0, iva: 10, stock: 22, minStock: 8, status: "Vigente", location: "Nevera 2–8 °C · Estante 2", controlNote: "Vacuna felina sin adyuvantes. Mantener cadena de frío 2–8 °C." },
  ],
  cimavetCatalog: [
    { regNumber: "EU/2/97/004/003", name: "Metacam 1,5 mg/ml (Meloxicam)", active: "Meloxicam", presentation: "Suspensión oral · Frasco 15 ml", lab: "Boehringer Ingelheim", type: "Ordinario", pvp: 14.6 },
    { regNumber: "2070 ESP", name: "Sedator 1 mg/ml (Medetomidina)", active: "Hidrocloruro de medetomidina", presentation: "Solución inyectable · Vial 10 ml", lab: "Dechra Veterinary", type: "Otros controles especiales", pvp: 18.5 },
    { regNumber: "2409 ESP", name: "Propovet Multidosis 10 mg/ml", active: "Propofol", presentation: "Emulsión inyectable · Ampolla 20 ml", lab: "B. Braun VetCare", type: "Otros controles especiales", pvp: 16.0 },
    { regNumber: "1768 ESP", name: "Dolethal 200 mg/ml", active: "Pentobarbital sódico", presentation: "Solución inyectable · Vial 100 ml", lab: "Fatro Ibérica", type: "Estupefaciente", pvp: 42.0 },
    { regNumber: "2475 ESP", name: "Semfortan 10 mg/ml (Metadona)", active: "Hidrocloruro de metadona", presentation: "Solución inyectable · Vial 10 ml", lab: "Dechra Veterinary", type: "Estupefaciente", pvp: 32.0 },
    { regNumber: "1942 ESP", name: "Diazepam 5 mg/ml", active: "Diazepam", presentation: "Solución inyectable · Ampollas 2 ml", lab: "B. Braun VetCare", type: "Psicótropo", pvp: 14.5 },
    { regNumber: "2815 ESP", name: "Synulox 250 mg", active: "Amoxicilina + Ác. Clavulánico", presentation: "Comprimidos · Caja 100 ud.", lab: "Zoetis", type: "Antibiótico", pvp: 28.0 },
    { regNumber: "2890 ESP", name: "Marbocyl P 20 mg", active: "Marbofloxacino", presentation: "Comprimidos · Caja 20 ud.", lab: "Vetoquinol", type: "Antibiótico", pvp: 22.5 },
    { regNumber: "EU/2/06/065/001", name: "Convenia 80 mg/ml", active: "Cefovecina sódica", presentation: "Polvo y disolvente · Vial 10 ml", lab: "Zoetis", type: "Antibiótico", pvp: 74.0 },
    { regNumber: "EU/2/06/062/005", name: "Cerenia 10 mg/ml", active: "Maropitant", presentation: "Solución inyectable · Vial 20 ml", lab: "Zoetis", type: "Ordinario", pvp: 38.0 },
    { regNumber: "EU/2/19/243/004", name: "Simparica Trio 10–20 kg", active: "Sarolaner + Moxidectina + Pirantel", presentation: "Comprimidos masticables", lab: "Zoetis", type: "Ordinario", pvp: 18.9 },
    { regNumber: "2385 ESP", name: "Seresto Collar Perro > 8 kg", active: "Imidacloprid + Flumetrina", presentation: "Collar 70 cm", lab: "Elanco", type: "Ordinario", pvp: 39.95 },
    { regNumber: "1521 ESP", name: "Advantix Pipetas 10–25 kg", active: "Imidacloprid + Permetrina", presentation: "Caja 4 pipetas", lab: "Elanco", type: "Ordinario", pvp: 29.9 },
    { regNumber: "2644 ESP", name: "Vetmedin 5 mg", active: "Pimobendán", presentation: "Cápsulas · Caja 100 ud.", lab: "Boehringer Ingelheim", type: "Ordinario", pvp: 54.0 },
  ],
  nextPrescriptionSeq: 149,
  prescriptions: [
    {
      id: "RX-2026-0148",
      dateIso: "2026-12-17",
      date: "17 dic 2026",
      medId: "med8",
      medName: "Meloxicam 1,5 mg/ml (Metacam)",
      active: "Meloxicam",
      regNumber: "EU/2/97/004/003",
      batch: "BI-6412M",
      medType: "Ordinario",
      petId: "pet1",
      clientId: "cli1",
      vet: "Dra. Marta Gómez",
      vetCol: "Col. 28/4109",
      visitId: "V-2026-0413",
      dosage: "1,8 ml cada 24 h durante 5 días (Vía oral, tras comida)",
      notes: "Suspender ante cualquier signo digestivo; combinar con protector gástrico.",
      status: "Emitida",
    },
    {
      id: "RX-2026-0147",
      dateIso: "2026-12-17",
      date: "17 dic 2026",
      medId: "med4",
      medName: "Amoxicilina + Ác. Clavulánico 250 mg",
      active: "Amoxicilina + Ácido clavulánico",
      regNumber: "2815 ESP",
      batch: "ZT-7721B",
      medType: "Antibiótico",
      petId: "pet5",
      clientId: "cli-shelter",
      vet: "Dr. Alejandro Vidal",
      vetCol: "Col. 28/3821",
      visitId: null,
      dosage: "1 comprimido cada 12 h durante 7 días (Vía oral)",
      notes: "Cobertura antibiótica post-cirugía. Notificada en PRESVET.",
      status: "Notificada PRESVET",
    },
    {
      id: "RX-2026-0146",
      dateIso: "2026-12-16",
      date: "16 dic 2026",
      medId: "med15",
      medName: "Metadona 10 mg/ml (Semfortan)",
      active: "Hidrocloruro de metadona",
      regNumber: "2475 ESP",
      batch: "DC-7814M",
      medType: "Estupefaciente",
      petId: "pet6",
      clientId: "cli-shelter",
      vet: "Dr. Alejandro Vidal",
      vetCol: "Col. 28/3821",
      visitId: null,
      dosage: "0,2 mg/kg IM dosis única prequirúrgica (Aplicación clínica)",
      notes: "Registrada en libro oficial de contabilidad de estupefacientes (Asiento #084).",
      status: "Libro oficial",
    },
    {
      id: "RX-2026-0145",
      dateIso: "2026-12-15",
      date: "15 dic 2026",
      medId: "med14",
      medName: "Diazepam 5 mg/ml",
      active: "Diazepam",
      regNumber: "1942 ESP",
      batch: "BB-5102D",
      medType: "Psicótropo",
      petId: "pet3",
      clientId: "cli2",
      vet: "Dra. Elena Pastor",
      vetCol: "Col. 28/4512",
      visitId: null,
      dosage: "0,5 mg/kg vía rectal de rescate en caso de crisis convulsiva",
      notes: "Sustancia psicotrópica. Entregada pauta escrita de actuación de urgencia.",
      status: "Emitida",
    },
    {
      id: "RX-2026-0144",
      dateIso: "2026-12-14",
      date: "14 dic 2026",
      medId: "med5",
      medName: "Marbofloxacino 20 mg",
      active: "Marbofloxacino",
      regNumber: "2890 ESP",
      batch: "VQ-3104M",
      medType: "Antibiótico",
      petId: "pet4",
      clientId: "cli3",
      vet: "Dra. Elena Pastor",
      vetCol: "Col. 28/4512",
      visitId: null,
      dosage: "1/2 comprimido cada 24 h durante 10 días (Vía oral)",
      notes: "Cat. B · Antibiograma adjunto en historial clínico. Notificada en PRESVET.",
      status: "Notificada PRESVET",
    },
    {
      id: "RX-2026-0143",
      dateIso: "2026-12-11",
      date: "11 dic 2026",
      medId: "med1",
      medName: "Medetomidina 1 mg/ml",
      active: "Hidrocloruro de medetomidina",
      regNumber: "2070 ESP",
      batch: "DC-4410A",
      medType: "Otros controles especiales",
      petId: "pet7",
      clientId: "cli-shelter",
      vet: "Dra. Marta Gómez",
      vetCol: "Col. 28/4109",
      visitId: null,
      dosage: "10 mcg/kg IV sedación para limpieza bucal (Aplicación clínica)",
      notes: "Uso exclusivo veterinario en consulta; revertida con atipamezol.",
      status: "Emitida",
    },
    {
      id: "RX-2026-0142",
      dateIso: "2026-12-06",
      date: "06 dic 2026",
      medId: "med6",
      medName: "Doxiciclina 100 mg",
      active: "Doxiciclina",
      regNumber: "3112 ESP",
      batch: "KZ-5508D",
      medType: "Antibiótico",
      petId: "pet8",
      clientId: "cli5",
      vet: "Dra. Marta Gómez",
      vetCol: "Col. 28/4109",
      visitId: null,
      dosage: "1/2 comprimido cada 12 h durante 14 días (Con alimento)",
      notes: "Seguimiento respiratorio; notificada en PRESVET.",
      status: "Notificada PRESVET",
    },
    {
      id: "RX-2026-0141",
      dateIso: "2026-11-28",
      date: "28 nov 2026",
      medId: "med9",
      medName: "Maropitant 10 mg/ml (Cerenia)",
      active: "Maropitant",
      regNumber: "EU/2/06/062/005",
      batch: "ZT-4019R",
      medType: "Ordinario",
      petId: "pet2",
      clientId: "cli9",
      vet: "Dra. Elena Pastor",
      vetCol: "Col. 28/4512",
      visitId: null,
      dosage: "0,5 ml SC cada 24 h durante 2 días (Aplicación clínica)",
      notes: "Control de episodio emético agudo.",
      status: "Emitida",
    },
  ],
  productCategories: ["Alimentación", "Higiene", "Accesorios", "Material clínico"],
  products: [
    { id: "prod1", sku: "RC-REN-7K", ean: "3182550711043", name: "Royal Canin Renal Canine", format: "Dieta clínica · Saco 7 kg", category: "Alimentación", brand: "Royal Canin", cost: 41.2, pvp: 64.9, iva: 10, stock: 6, minStock: 3, location: "Recepción · Lineal dietas A1", note: "Dieta clínica bajo recomendación veterinaria." },
    { id: "prod2", sku: "HL-IDF-3K", ean: "0052742018805", name: "Hill’s Prescription Diet i/d Feline", format: "Dieta digestiva · Saco 3 kg", category: "Alimentación", brand: "Hill’s Pet Nutrition", cost: 27.5, pvp: 42.5, iva: 10, stock: 2, minStock: 3, location: "Recepción · Lineal dietas A2", note: "Revisar reposición semanal." },
    { id: "prod3", sku: "AD-URI-15", ean: "8410650182210", name: "Advance Veterinary Diets Urinary", format: "Dieta urinaria · Saco 1,5 kg", category: "Alimentación", brand: "Affinity Advance", cost: 14.1, pvp: 22.9, iva: 10, stock: 9, minStock: 4, location: "Recepción · Lineal dietas B1", note: "Alta rotación en pacientes felinos." },
    { id: "prod4", sku: "PP-FF-30", ean: "7613035059214", name: "Fortiflora Canine Probiótico", format: "Suplemento · Caja 30 sobres", category: "Alimentación", brand: "Purina Pro Plan", cost: 19.8, pvp: 31.5, iva: 10, stock: 11, minStock: 4, location: "Mostrador · Estantería suplementos", note: "Complemento nutricional digestivo." },
    { id: "prod5", sku: "DX-PYO-200", ean: "3660176502110", name: "Douxo S3 Pyo Champú", format: "Clorhexidina 3% · Frasco 200 ml", category: "Higiene", brand: "Ceva Salud Animal", cost: 12.4, pvp: 21.8, iva: 21, stock: 8, minStock: 3, location: "Estantería dermatología · C1", note: "Uso dermatológico recomendado." },
    { id: "prod6", sku: "OT-CLN-18", ean: "8470001592831", name: "Otoclean Limpiador Ótico", format: "Solución ótica · 18 viales x 5 ml", category: "Higiene", brand: "Ecuphar", cost: 9.6, pvp: 16.9, iva: 21, stock: 0, minStock: 4, location: "Estantería higiene · C2", note: "Agotado · Pendiente de reposición." },
    { id: "prod7", sku: "AC-ISB-M", ean: "8435192004129", name: "Collar Isabelino Acolchado M", format: "Postoperatorio · Cuello 28–34 cm", category: "Accesorios", brand: "Buster Kruuse", cost: 6.8, pvp: 14.5, iva: 21, stock: 5, minStock: 3, location: "Almacén quirófano · Cajón D1", note: "Ajuste con velcro suave." },
    { id: "prod8", sku: "AC-BDY-S", ean: "8718868271042", name: "Body Postquirúrgico Talla S", format: "Algodón elástico · Gato / Perro mini", category: "Accesorios", brand: "Medical Pet Shirt", cost: 13.5, pvp: 24.9, iva: 21, stock: 2, minStock: 3, location: "Almacén quirófano · Cajón D2", note: "Alternativa cómoda al collar isabelino." },
    { id: "prod9", sku: "MC-GAS-100", ean: "8421004501129", name: "Gasas estériles 10×10 cm", format: "Material fungible · Caja 100 sobres", category: "Material clínico", brand: "B. Braun VetCare", cost: 8.4, pvp: 14.5, iva: 21, stock: 18, minStock: 6, location: "Almacén clínica · Armario fungibles A1", note: "Consumo interno de curas y lotes de protectora." },
    { id: "prod10", sku: "MC-SUT-30", ean: "4039234189201", name: "Sutura Monosyn 3/0 HR26", format: "Absorbible sintética · Caja 36 sobres", category: "Material clínico", brand: "B. Braun VetCare", cost: 58.0, pvp: 89.0, iva: 21, stock: 4, minStock: 3, location: "Quirófano · Cajón suturas", note: "Material quirúrgico interno (no venta al público)." },
    { id: "prod11", sku: "MC-VND-75", ean: "5705940081123", name: "Vendas cohesivas 7,5 cm", format: "Autoadherente · Pack 12 rollos", category: "Material clínico", brand: "Buster Kruuse", cost: 12.1, pvp: 21.6, iva: 21, stock: 9, minStock: 4, location: "Consulta 1 · Cajón curas", note: "Uso en curas y dispensación en botiquín." },
  ],
  stockMovements: [
    { id: "mov-seed-1", dateIso: "2026-12-22", time: "10:15", itemId: "med7", kind: "Medicamento", itemName: "Cefovecina 80 mg/ml (Convenia)", prevStock: 1, newStock: 0, delta: -1, reason: "Consumo interno", note: "Último vial aplicado en hospitalización", user: "Dra. Marta Gómez" },
    { id: "mov-seed-2", dateIso: "2026-12-21", time: "17:40", itemId: "prod6", kind: "Producto", itemName: "Otoclean Limpiador Ótico", prevStock: 2, newStock: 0, delta: -2, reason: "Recuento físico", note: "Cuadre de lineal de higiene", user: "Sergio Martín" },
    { id: "mov-seed-3", dateIso: "2026-12-19", time: "11:05", itemId: "med4", kind: "Medicamento", itemName: "Amoxicilina + Ác. Clavulánico 250 mg", prevStock: 6, newStock: 14, delta: 8, reason: "Entrada de compra", note: "Albarán Centauro #A-2026-884", user: "Sergio Martín" },
    { id: "mov-seed-4", dateIso: "2026-12-18", time: "13:20", itemId: "prod1", kind: "Producto", itemName: "Royal Canin Renal Canine", prevStock: 2, newStock: 6, delta: 4, reason: "Entrada de compra", note: "Reposición dietas clínicas", user: "Carmen Ruiz" },
    { id: "mov-seed-5", dateIso: "2026-12-16", time: "18:10", itemId: "med2", kind: "Medicamento", itemName: "Propofol 10 mg/ml", prevStock: 7, newStock: 6, delta: -1, reason: "Merma / Rotura", note: "Ampolla fracturada en preparación de quirófano", user: "Laura Navarro (ATV)" },
    { id: "mov-seed-6", dateIso: "2026-12-15", time: "09:30", itemId: "prod9", kind: "Producto", itemName: "Gasas estériles 10×10 cm", prevStock: 10, newStock: 18, delta: 8, reason: "Entrada de compra", note: "Pedido mensual de fungibles B. Braun", user: "Sergio Martín" },
  ],
  sales: [
    {
      id: "V-2026-089",
      date: "17 dic 2026",
      time: "11:20",
      clientId: "cli1",
      payerClientId: "cli1",
      petId: "pet1",
      staff: "Carmen Ruiz",
      status: "Borrador",
      invoiceId: null,
      items: [
        { prodId: "prod1", name: "Royal Canin Renal Canine (7 kg)", qty: 1, pvp: 64.9, iva: 10 },
        { prodId: "prod4", name: "Fortiflora Canine Probiótico (30 sobres)", qty: 1, pvp: 31.5, iva: 10 },
      ],
      note: "Recogida en mostrador tras consulta.",
    },
    {
      id: "V-2026-088",
      date: "17 dic 2026",
      time: "10:05",
      clientId: "walkin",
      payerClientId: "walkin",
      petId: null,
      staff: "Carmen Ruiz",
      status: "Facturada",
      invoiceId: "F-2026-1041",
      items: [
        { prodId: "prod5", name: "Douxo S3 Pyo Champú (200 ml)", qty: 1, pvp: 21.8, iva: 21 },
      ],
      note: "Venta directa en recepción · Cobrada en mostrador.",
    },
    {
      id: "V-2026-087",
      date: "17 dic 2026",
      time: "09:30",
      clientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: null,
      staff: "Sergio Martín",
      status: "Borrador",
      invoiceId: null,
      items: [
        { prodId: "prod9", name: "Gasas estériles 10×10 cm (Caja 100)", qty: 2, pvp: 14.5, iva: 21 },
        { prodId: "prod11", name: "Vendas cohesivas 7,5 cm (Pack 12)", qty: 1, pvp: 21.6, iva: 21 },
      ],
      note: "Lote de material fungible para botiquín de la protectora.",
    },
    {
      id: "V-2026-086",
      date: "16 dic 2026",
      time: "18:45",
      clientId: "cli3",
      payerClientId: "cli3",
      petId: "pet4",
      staff: "Carmen Ruiz",
      status: "Facturada",
      invoiceId: "F-2026-1040",
      items: [
        { prodId: "prod3", name: "Advance Veterinary Diets Urinary (1,5 kg)", qty: 2, pvp: 22.9, iva: 10 },
      ],
      note: "Facturada en F-2026-1040.",
    },
    {
      id: "V-2026-085",
      date: "16 dic 2026",
      time: "17:10",
      clientId: "cli9",
      payerClientId: "cli9",
      petId: "pet2",
      staff: "Carmen Ruiz",
      status: "Borrador",
      items: [
        { prodId: "prod8", name: "Body Postquirúrgico Talla S", qty: 1, pvp: 24.9, iva: 21 },
        { prodId: "prod5", name: "Douxo S3 Pyo Champú (200 ml)", qty: 1, pvp: 21.8, iva: 21 },
      ],
      note: "Pendiente de confirmar si añade dieta digestiva.",
    },
    {
      id: "V-2026-084",
      date: "16 dic 2026",
      time: "12:15",
      clientId: "cli2",
      payerClientId: "cli2",
      petId: "pet3",
      staff: "Carmen Ruiz",
      status: "Facturada",
      invoiceId: "F-2026-1039",
      items: [
        { prodId: "prod7", name: "Collar Isabelino Acolchado M", qty: 1, pvp: 14.5, iva: 21 },
      ],
      note: "Cobrada en recepción.",
    },
    {
      id: "V-2026-083",
      date: "15 dic 2026",
      time: "19:00",
      clientId: "cli6",
      payerClientId: "cli6",
      petId: "pet13",
      staff: "Sergio Martín",
      status: "Facturada",
      invoiceId: "F-2026-1036",
      items: [
        { prodId: "prod11", name: "Vendas cohesivas 7,5 cm (Pack 12)", qty: 1, pvp: 21.6, iva: 21 },
      ],
      note: "Facturada y cobrada.",
    },
    {
      id: "V-2026-082",
      date: "14 dic 2026",
      time: "16:20",
      clientId: "cli5",
      payerClientId: "cli5",
      petId: "pet8",
      staff: "Carmen Ruiz",
      status: "Facturada",
      invoiceId: "F-2026-1036",
      items: [
        { prodId: "prod2", name: "Hill’s Prescription Diet i/d Feline (3 kg)", qty: 1, pvp: 42.5, iva: 10 },
      ],
      note: "Facturada y cobrada.",
    },
  ],
  nextInvoiceSeq: 1043,
  nextSaleSeq: 90,
  nextGroomingSeq: 47,
  nextQuoteSeq: 19,
  groomings: [
    {
      id: "PEL-2026-046",
      date: "17 dic 2026",
      time: "12:15",
      clientId: "cli1",
      payerClientId: "cli1",
      petId: "pet1",
      staff: "Paula Serrano",
      status: "Borrador",
      invoiceId: null,
      items: [
        { srvId: "srv23", code: "PEL-02", name: "Peluquería completa canina (baño + corte)", qty: 1, pvp: 45.0, iva: 21 },
        { srvId: "srv30", code: "PEL-09", name: "Corte de uñas y limpieza auricular de peluquería", qty: 1, pvp: 14.0, iva: 21 },
      ],
      note: "Corte de mantenimiento a tijera en patas y faldón. Muy tranquila durante el secado.",
    },
    {
      id: "PEL-2026-045",
      date: "17 dic 2026",
      time: "10:30",
      clientId: "cli4",
      payerClientId: "cli4",
      petId: "pet9",
      staff: "Paula Serrano",
      status: "Borrador",
      invoiceId: null,
      items: [
        { srvId: "srv22", code: "PEL-01", name: "Baño terapéutico dermatológico + secado", qty: 1, pvp: 34.0, iva: 21 },
      ],
      note: "Champú dermatológico pautado · 10 min de contacto y secado a baja temperatura.",
    },
    {
      id: "PEL-2026-044",
      date: "17 dic 2026",
      time: "09:15",
      clientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: "pet5",
      staff: "Paula Serrano",
      status: "Borrador",
      invoiceId: null,
      items: [
        { srvId: "srv24", code: "PEL-03", name: "Baño higiénico y cepillado (perro pequeño < 10 kg)", qty: 1, pvp: 18.0, iva: 21 },
        { srvId: "srv31", code: "PEL-10", name: "Suplemento por nudos / manto muy enredado", qty: 1, pvp: 15.0, iva: 21 },
      ],
      note: "Tarifa protectora · Desenredado previo a sesión de fotos para adopción.",
    },
    {
      id: "PEL-2026-043",
      date: "16 dic 2026",
      time: "17:30",
      clientId: "cli2",
      payerClientId: "cli2",
      petId: "pet3",
      staff: "Paula Serrano",
      status: "Facturada",
      invoiceId: "FP-2026-018",
      items: [
        { srvId: "srv27", code: "PEL-06", name: "Deslanado y retirada de subpelo", qty: 1, pvp: 38.0, iva: 21 },
      ],
      note: "Retirada de muda invernal completa.",
    },
    {
      id: "PEL-2026-042",
      date: "16 dic 2026",
      time: "11:45",
      clientId: "cli3",
      payerClientId: "cli3",
      petId: "pet4",
      staff: "Paula Serrano",
      status: "Facturada",
      invoiceId: "FP-2026-017",
      items: [
        { srvId: "srv28", code: "PEL-07", name: "Peluquería felina (cepillado, desenredado e higiene)", qty: 1, pvp: 42.0, iva: 21 },
      ],
      note: "Manejo cat-friendly sin sedación, buena tolerancia al cepillado.",
    },
    {
      id: "PEL-2026-041",
      date: "15 dic 2026",
      time: "16:00",
      clientId: "cli6",
      payerClientId: "cli6",
      petId: "pet10",
      staff: "Paula Serrano",
      status: "Borrador",
      invoiceId: null,
      items: [
        { srvId: "srv29", code: "PEL-08", name: "Corte higiénico parcial (almohadillas, zona perianal y ojos)", qty: 1, pvp: 18.0, iva: 21 },
      ],
      note: "Repaso higiénico rápido.",
    },
  ],
  batchDrafts: [],
  nextBatchSeq: 2,
  batchTemplates: [
    {
      id: "tpl-id-pass",
      name: "Microchip + Pasaporte",
      builtin: true,
      commonExam: "Exploración general previa sin incidencias. Comprobación de lector ISO antes y después de la implantación.",
      commonDiagnosis: "Paciente sano · Acto de identificación y documentación oficial.",
      tasks: [
        { type: "Implantación de microchip", srvId: "srv7", label: "Implantación de microchip + alta RIAC", pvp: 38.0, iva: 21 },
        { type: "Generación de pasaporte", srvId: "srv8", label: "Emisión de pasaporte europeo", pvp: 22.0, iva: 21 },
      ],
    },
    {
      id: "tpl-shelter-entry",
      name: "Entrada protectora (Chip + Vacuna + Desparasit.)",
      builtin: true,
      commonExam: "Exploración de entrada en colectividad sin alteraciones agudas. Mucosas rosadas, estado general adecuado para protocolo preventivo.",
      commonDiagnosis: "Apto para protocolo sanitario de entrada.",
      tasks: [
        { type: "Implantación de microchip", srvId: "srv7", label: "Implantación de microchip + alta RIAC", pvp: 38.0, iva: 21 },
        { type: "Vacunación", srvId: "srv5", label: "Vacunación polivalente canina / trivalente felina", pvp: 42.0, iva: 21, medId: "med16", commonLot: "NB-4821A", nextDate: "17 dic 2027" },
        { type: "Desparasitación", srvId: null, label: "Desparasitación interna / externa", pvp: 18.9, iva: 10, medId: "med10", commonLot: "ST-9021P", nextDate: "17 mar 2027" },
      ],
    },
    {
      id: "tpl-annual-vax",
      name: "Campaña vacunación anual",
      builtin: true,
      commonExam: "Exploración pre-vacunal completa sin incidencias. Apto para revacunación anual.",
      commonDiagnosis: "Paciente sano · Revacunación preventiva.",
      tasks: [
        { type: "Vacunación", srvId: "srv5", label: "Vacunación polivalente canina / trivalente felina", pvp: 42.0, iva: 21, medId: "med16", commonLot: "NB-4821A", nextDate: "17 dic 2027" },
        { type: "Vacunación", srvId: "srv6", label: "Vacunación antirrábica oficial", pvp: 28.0, iva: 21, medId: "med16", commonLot: "RB-2026P", nextDate: "17 dic 2027" },
      ],
    },
    {
      id: "tpl-feline-screen",
      name: "Protocolo felino (Test FeLV/FIV + Trivalente)",
      builtin: true,
      commonExam: "Exploración felina en ambiente tranquilo sin alteraciones significativas. Extracción para test rápido serológico.",
      commonDiagnosis: "Control preventivo felino.",
      tasks: [
        { type: "Test rápido / Analítica", srvId: "srv13", label: "Test rápido serológico (Leishmania / FeLV-FIV)", pvp: 28.0, iva: 21 },
        { type: "Vacunación", srvId: "srv5", label: "Vacunación polivalente canina / trivalente felina", pvp: 42.0, iva: 21, medId: "med17", commonLot: "PV-9104F", nextDate: "17 dic 2027" },
      ],
    },
  ],
  batchHistory: [
    {
      id: "L-2026-0001",
      dateIso: "2026-12-15",
      date: "15 dic 2026",
      time: "11:15",
      clientId: "cli-shelter",
      payerClientId: "cli-shelter",
      vet: "Dra. Marta Gómez",
      visitType: "Vacunación y desparasitación",
      reason: "Microchip + Pasaporte europeo · Entrada diciembre",
      commonExam: "Exploración general previa sin incidencias. Lectura de transpondedor verificada.",
      commonDiagnosis: "Pacientes aptos para identificación oficial.",
      billingMode: "per-visit-draft",
      invoiceId: "draft-visit-V-2026-0410",
      invoiceIds: ["draft-visit-V-2026-0410", "draft-visit-V-2026-0411"],
      visitIds: ["V-2026-0410", "V-2026-0411"],
      tasks: [
        { id: "bt-h1", type: "Implantación de microchip", srvId: "srv7", label: "Implantación de microchip + alta RIAC", pvp: 25.0, iva: 21 },
        { id: "bt-h2", type: "Generación de pasaporte", srvId: "srv8", label: "Emisión de pasaporte europeo", pvp: 16.0, iva: 21 },
      ],
      rows: [
        { petId: "pet5", petName: "Canela", species: "Perro", breed: "Podenco", weight: "13,4", newChip: "941000028101001", passportNo: "ES2800712001", note: "Lectura OK tras implantación.", visitId: "V-2026-0410", status: "Finalizada", lots: {}, testResults: {}, skippedTaskIds: [] },
        { petId: "pet7", petName: "Duke", species: "Perro", breed: "Mestizo", weight: "24,0", newChip: "941000028101003", passportNo: "ES2800712003", note: "Manejo tranquilo con bozal preventivo.", visitId: "V-2026-0411", status: "Finalizada", lots: {}, testResults: {}, skippedTaskIds: [] },
      ],
      total: 82.0,
    },
  ],
  quotes: [
    {
      id: "P-2026-0018",
      date: "17 dic 2026",
      validUntil: "16 ene 2027",
      ownerClientId: "cli6",
      payerClientId: "cli6",
      petId: "pet10",
      petLabel: "Nala (Gato)",
      status: "Enviado",
      notes: "Incluye valoración preanestésica y limpieza dental con ultrasonidos bajo anestesia inhalatoria.",
      items: [
        { desc: "Analítica preoperatoria básica", qty: 1, unitPrice: 45.0, iva: 21 },
        { desc: "Limpieza bucal con ultrasonidos", qty: 1, unitPrice: 105.0, iva: 21 },
        { desc: "Anestesia inhalatoria isoflurano", qty: 1, unitPrice: 45.0, iva: 21 },
      ],
    },
    {
      id: "P-2026-0017",
      date: "15 dic 2026",
      validUntil: "14 ene 2027",
      ownerClientId: "cli8",
      payerClientId: "cli8",
      petId: "pet12",
      petLabel: "Otto (Perro)",
      status: "Aceptado",
      notes: "Presupuesto aceptado telefónicamente · Quirófano reservado para el 23 dic 2026.",
      items: [
        { desc: "Limpieza bucal con ultrasonidos", qty: 1, unitPrice: 110.0, iva: 21 },
        { desc: "Anestesia inhalatoria isoflurano", qty: 1, unitPrice: 45.0, iva: 21 },
      ],
    },
    {
      id: "P-2026-0016",
      date: "14 dic 2026",
      validUntil: "13 ene 2027",
      ownerClientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: "pet5",
      petLabel: "Lote enero (10 esterilizaciones)",
      status: "Borrador",
      notes: "Tarifa convenio Protectora Huellas del Sur · Pendiente de confirmar fechas de quirófano.",
      items: [
        { desc: "Esterilización convenio protectora (lote)", qty: 10, unitPrice: 52.0, iva: 21 },
        { desc: "Microchip + alta RIAC (lote)", qty: 10, unitPrice: 16.0, iva: 21 },
      ],
    },
    {
      id: "P-2026-0015",
      date: "05 nov 2026",
      validUntil: "05 dic 2026",
      ownerClientId: "cli1",
      payerClientId: "cli1",
      petId: "pet1",
      petLabel: "Kira (Perro)",
      status: "Caducado",
      notes: "Validez de 30 días vencida sin confirmación previa.",
      items: [
        { desc: "Estudio radiográfico completo de cadera y rodilla", qty: 1, unitPrice: 120.0, iva: 21 },
        { desc: "Sedación ligera (Medetomidina)", qty: 1, unitPrice: 25.0, iva: 10 },
      ],
    },
  ],
  invoices: [
    {
      id: "draft-visit-V-2026-0409",
      isDraft: true,
      activityId: "vet",
      documentType: "Borrador",
      visitId: "V-2026-0409",
      date: "17 dic 2026",
      origin: "Consulta / Visita · V-2026-0409",
      ownerClientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: "pet6",
      petLabel: "Bruma (Gato)",
      status: "Borrador",
      method: "—",
      paidAmount: 0,
      items: [
        { desc: "Esterilización felina (Bruma)", qty: 1, unitPrice: 95.0, iva: 21 },
      ],
    },
    {
      id: "draft-visit-V-2026-0410",
      isDraft: true,
      activityId: "vet",
      documentType: "Borrador",
      visitId: "V-2026-0410",
      date: "17 dic 2026",
      origin: "Consulta / Visita · V-2026-0410",
      ownerClientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: "pet5",
      petLabel: "Canela (Perro)",
      status: "Borrador",
      method: "—",
      paidAmount: 0,
      items: [
        { desc: "Microchip + alta RIAC (Canela)", qty: 1, unitPrice: 38.0, iva: 21 },
      ],
    },
    {
      id: "draft-visit-V-2026-0411",
      isDraft: true,
      activityId: "vet",
      documentType: "Borrador",
      visitId: "V-2026-0411",
      date: "17 dic 2026",
      origin: "Consulta / Visita · V-2026-0411",
      ownerClientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: "pet7",
      petLabel: "Duke (Perro)",
      status: "Borrador",
      method: "—",
      paidAmount: 0,
      items: [
        { desc: "Analítica preoperatoria (Duke)", qty: 1, unitPrice: 55.0, iva: 21 },
      ],
    },
    {
      id: "draft-2",
      isDraft: true,
      date: "17 dic 2026",
      origin: "Consulta / Visita",
      ownerClientId: "cli5",
      payerClientId: "cli5",
      petId: "pet8",
      petLabel: "Simba (Gato)",
      status: "Borrador",
      method: "—",
      paidAmount: 0,
      items: [
        { desc: "Ecografía abdominal completa", qty: 1, unitPrice: 68.0, iva: 21 },
        { desc: "Maropitant 10 mg/ml (aplicación clínica)", qty: 1, unitPrice: 16.0, iva: 10 },
      ],
    },
    {
      id: "FP-2026-018",
      isDraft: false,
      groomingId: "PEL-2026-043",
      date: "16 dic 2026",
      operationDate: "2026-12-16",
      documentType: "Ordinaria",
      origin: "Peluquería · PEL-2026-043",
      ownerClientId: "cli2",
      payerClientId: "cli2",
      petId: "pet3",
      petLabel: "Thor (Perro)",
      status: "Pagada",
      method: "Tarjeta",
      paidAmount: 38.0,
      items: [
        { desc: "Deslanado y retirada de subpelo", qty: 1, unitPrice: 38.0, iva: 21 },
      ],
    },
    {
      id: "FP-2026-017",
      isDraft: false,
      groomingId: "PEL-2026-042",
      date: "16 dic 2026",
      operationDate: "2026-12-16",
      documentType: "Ordinaria",
      origin: "Peluquería · PEL-2026-042",
      ownerClientId: "cli3",
      payerClientId: "cli3",
      petId: "pet4",
      petLabel: "Misu (Gato)",
      status: "Pagada",
      method: "Efectivo",
      paidAmount: 42.0,
      items: [
        { desc: "Peluquería felina (cepillado, desenredado e higiene)", qty: 1, unitPrice: 42.0, iva: 21 },
      ],
    },
    {
      id: "F-2026-1042",
      isDraft: false,
      date: "17 dic 2026",
      origin: "Consulta / Visita · V-2026-0413",
      ownerClientId: "cli1",
      payerClientId: "cli1",
      petId: "pet1",
      petLabel: "Kira (Perro)",
      status: "Pendiente",
      method: "—",
      paidAmount: 0,
      items: [
        { desc: "Consulta clínica general", qty: 1, unitPrice: 38.0, iva: 21 },
        { desc: "Radiografía digital (2 proyecciones)", qty: 1, unitPrice: 65.0, iva: 21 },
        { desc: "Medetomidina 1 mg/ml (dosis sedación)", qty: 1, unitPrice: 18.5, iva: 10 },
        { desc: "Omeprazol 20 mg (aplicación / pauta inicial)", qty: 1, unitPrice: 9.8, iva: 10 },
      ],
    },
    {
      id: "F-2026-1041",
      isDraft: false,
      date: "17 dic 2026",
      origin: "Venta mostrador · V-2026-088",
      ownerClientId: "walkin",
      payerClientId: "walkin",
      petId: null,
      petLabel: "—",
      status: "Pagada",
      method: "Tarjeta",
      paidAmount: 21.8,
      items: [
        { desc: "Douxo S3 Pyo Champú (200 ml)", qty: 1, unitPrice: 21.8, iva: 21 },
      ],
    },
    {
      id: "F-2026-1040",
      isDraft: false,
      date: "17 dic 2026",
      origin: "Consulta / Visita",
      ownerClientId: "cli3",
      payerClientId: "cli3",
      petId: "pet4",
      petLabel: "Misu (Gato)",
      status: "Pagada",
      method: "Tarjeta",
      paidAmount: 140.0,
      items: [
        { desc: "Control geriátrico renal", qty: 1, unitPrice: 36.0, iva: 21 },
        { desc: "Perfil bioquímico renal (SDMA + Creat)", qty: 1, unitPrice: 58.2, iva: 21 },
        { desc: "Advance Veterinary Diets Urinary (1,5 kg)", qty: 2, unitPrice: 22.9, iva: 10 },
      ],
    },
    {
      id: "F-2026-1039",
      isDraft: false,
      date: "17 dic 2026",
      origin: "Consulta / Visita",
      ownerClientId: "cli2",
      payerClientId: "cli2",
      petId: "pet3",
      petLabel: "Thor (Perro)",
      status: "Pagada",
      method: "Efectivo",
      paidAmount: 66.5,
      items: [
        { desc: "Vacunación anual polivalente", qty: 1, unitPrice: 40.0, iva: 21 },
        { desc: "Desparasitación interna (aplicación clínica)", qty: 1, unitPrice: 12.0, iva: 10 },
        { desc: "Collar Isabelino Acolchado M", qty: 1, unitPrice: 14.5, iva: 21 },
      ],
    },
    {
      id: "F-2026-1038",
      isDraft: false,
      activityId: "vet",
      date: "15 dic 2026",
      origin: "Consulta / Visita · Lote",
      ownerClientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: "pet6",
      petLabel: "Lote mensual (6 mascotas)",
      status: "Pendiente",
      method: "Transferencia",
      paidAmount: 0,
      irpfRate: 15,
      irpfTaxId: "irpf-prof-15",
      irpfTaxName: "Profesional general",
      irpfFrozen: true,
      items: [
        { desc: "Vacunación trivalente felina (lote 6 gatos)", qty: 6, unitPrice: 28.0, iva: 21 },
        { desc: "Test rápido FeLV/FIV (lote 6)", qty: 6, unitPrice: 24.0, iva: 21 },
      ],
    },
    {
      id: "F-2026-1037",
      isDraft: false,
      date: "14 dic 2026",
      origin: "Consulta / Visita",
      ownerClientId: "cli8",
      payerClientId: "cli8",
      petId: "pet12",
      petLabel: "Otto (Perro)",
      status: "Parcial",
      method: "Tarjeta",
      paidAmount: 50.0,
      items: [
        { desc: "Analítica preoperatoria completa", qty: 1, unitPrice: 65.0, iva: 21 },
        { desc: "Reserva quirófano limpieza bucal (23 dic)", qty: 1, unitPrice: 50.0, iva: 21 },
      ],
    },
    {
      id: "F-2026-1036",
      isDraft: false,
      activityId: "vet",
      date: "11 dic 2026",
      origin: "Consulta / Visita · Lote",
      ownerClientId: "cli-shelter",
      payerClientId: "cli-shelter",
      petId: "pet7",
      petLabel: "Duke (Perro) · Hospitalización",
      status: "Pendiente",
      method: "—",
      paidAmount: 0,
      irpfRate: 15,
      irpfTaxId: "irpf-prof-15",
      irpfTaxName: "Profesional general",
      irpfFrozen: true,
      items: [
        { desc: "Hospitalización 24 h + fluidoterapia", qty: 1, unitPrice: 118.5, iva: 21 },
        { desc: "Amoxicilina + Clavulánico (aplicación)", qty: 1, unitPrice: 28.0, iva: 10 },
      ],
    },
    {
      id: "F-2026-1035",
      isDraft: false,
      date: "10 dic 2026",
      origin: "Consulta / Visita",
      ownerClientId: "cli6",
      payerClientId: "cli6",
      petId: "pet10",
      petLabel: "Nala (Gato)",
      status: "Anulada",
      method: "—",
      paidAmount: 0,
      items: [
        { desc: "Limpieza bucal (reprogramada)", qty: 1, unitPrice: 38.0, iva: 21 },
      ],
    },
  ],
  nextHospitalSeq: 45,
  hospitalCages: [
    { id: "cage-j1", code: "J-01", name: "Jaula Mixta 1", area: "Mixta (Perros / Gatos)", size: "Mediana", status: "Disponible", notes: "Acero inoxidable · Uso indistinto perro/gato." },
    { id: "cage-j2", code: "J-02", name: "Jaula Mixta 2", area: "Mixta (Perros / Gatos)", size: "Mediana", status: "Disponible", notes: "Acero inoxidable · Toma eléctrica para bomba." },
    { id: "cage-j3", code: "J-03", name: "Jaula Mixta 3", area: "Mixta (Perros / Gatos)", size: "Grande", status: "Ocupada", notes: "Acceso doble puerta · Soporte de gotero." },
    { id: "cage-j4", code: "J-04", name: "Jaula Mixta 4", area: "Mixta (Perros / Gatos)", size: "Pequeña", status: "Ocupada", notes: "Nivel superior tranquilo · Bandeja extraíble." },
    { id: "cage-j5", code: "J-05", name: "Jaula Mixta 5", area: "Mixta (Perros / Gatos)", size: "Mediana", status: "Disponible", notes: "Acero inoxidable · Separador móvil." },
    { id: "cage-j6", code: "J-06", name: "Box Suelo 6", area: "Mixta (Perros / Gatos)", size: "Box suelo", status: "Limpieza / Desinfección", notes: "Box amplio para perros grandes o postquirúrgicos." },
    { id: "cage-uci1", code: "UCI-01", name: "Box UCI / Oxígeno 1", area: "UCI / Cuidados Intensivos", size: "Mediana", status: "Ocupada", notes: "Toma de oxígeno, monitor multiparamétrico y manta térmica." },
    { id: "cage-ais1", code: "AIS-01", name: "Aislamiento Infecciosos 1", area: "Aislamiento / Infecciosos", size: "Grande", status: "Disponible", notes: "Ventilación independiente y protocolo de barrera." },
    { id: "cage-exo1", code: "EXO-01", name: "Incubadora Exóticos 1", area: "Exóticos", size: "Pequeña", status: "Disponible", notes: "Control térmico y de humedad para pequeños mamíferos y aves." },
  ],
  hospitalStays: [
    {
      id: "H-2026-0044",
      cageId: "cage-uci1",
      petId: "pet8",
      clientId: "cli5",
      vet: "Dr. Alejandro Vidal",
      admittedAt: "17 dic 2026 · 08:40",
      expectedDischarge: "18 dic 2026",
      dischargedAt: "",
      status: "Crítico",
      reason: "Monitorización cardiorrespiratoria (soplo sistólico grado II) y oxigenoterapia",
      fluidRate: "Suero glucosado 5% a 10 ml/h · Bomba de infusión",
      dietPlan: "Ayuno controlado; valorar dieta húmeda tras estabilización respiratoria",
      estimatedDailyRate: 95.0,
      treatments: [
        { id: "tr-1", time: "09:00", label: "Furosemida IV", dose: "2 mg/kg", route: "IV", done: true, doneBy: "Dra. Marta Gómez", doneAt: "09:05" },
        { id: "tr-2", time: "13:00", label: "Control saturación O₂ y FR", dose: "Monitorización", route: "Control", done: true, doneBy: "Laura Navarro (ATV)", doneAt: "13:02" },
        { id: "tr-3", time: "17:00", label: "Furosemida IV", dose: "2 mg/kg", route: "IV", done: false, doneBy: "", doneAt: "" },
        { id: "tr-4", time: "21:00", label: "Pimobendán oral", dose: "1,25 mg", route: "VO", done: false, doneBy: "", doneAt: "" },
      ],
      vitalsLog: [
        { time: "13:00", temp: "38,1", hr: "168", rr: "34", weight: "7,8", note: "Mejoría respiratoria en cámara de O₂ al 40%.", by: "Laura Navarro (ATV)" },
        { time: "09:00", temp: "37,9", hr: "184", rr: "42", weight: "7,8", note: "Ingreso con taquipnea leve; se coloca oxígeno.", by: "Dr. Alejandro Vidal" },
      ],
    },
    {
      id: "H-2026-0043",
      cageId: "cage-j4",
      petId: "pet4",
      clientId: "cli3",
      vet: "Dra. Elena Pastor",
      admittedAt: "16 dic 2026 · 17:15",
      expectedDischarge: "18 dic 2026",
      dischargedAt: "",
      status: "Observación",
      reason: "Descompensación renal (IRIS II) · Fluidoterapia IV y control de diuresis",
      fluidRate: "Ringer Lactato 14 ml/h · Catéter cefálica derecha",
      dietPlan: "Royal Canin Renal húmeda templada (pequeñas porciones c/6 h)",
      estimatedDailyRate: 68.0,
      treatments: [
        { id: "tr-5", time: "08:30", label: "Maropitant SC", dose: "1 mg/kg", route: "SC", done: true, doneBy: "Dra. Elena Pastor", doneAt: "08:35" },
        { id: "tr-6", time: "12:00", label: "Control diuresis y pesaje", dose: "Control", route: "Control", done: true, doneBy: "Sergio Martín", doneAt: "12:10" },
        { id: "tr-7", time: "18:00", label: "Bioquímica control creatinina", dose: "Analítica", route: "Lab", done: false, doneBy: "", doneAt: "" },
      ],
      vitalsLog: [
        { time: "12:00", temp: "38,4", hr: "152", rr: "26", weight: "4,1", note: "Toleró 35 g de dieta renal sin náuseas. Diuresis normal.", by: "Sergio Martín" },
      ],
    },
    {
      id: "H-2026-0042",
      cageId: "cage-j3",
      petId: "pet7",
      clientId: "cli-shelter",
      vet: "Dra. Marta Gómez",
      admittedAt: "16 dic 2026 · 11:00",
      expectedDischarge: "17 dic 2026",
      dischargedAt: "",
      status: "Alta pendiente",
      reason: "Vigilancia post-esterilización y cobertura antibiótica 24 h",
      fluidRate: "Sin fluidoterapia (vía retirada tras tolerancia oral)",
      dietPlan: "Dieta blanda digestiva · 2 tomas completas",
      estimatedDailyRate: 54.0,
      treatments: [
        { id: "tr-8", time: "09:00", label: "Amoxicilina + Clavulánico", dose: "12,5 mg/kg", route: "VO", done: true, doneBy: "Laura Navarro (ATV)", doneAt: "09:10" },
        { id: "tr-9", time: "09:00", label: "Meloxicam oral", dose: "0,1 mg/kg", route: "VO", done: true, doneBy: "Laura Navarro (ATV)", doneAt: "09:12" },
        { id: "tr-10", time: "16:30", label: "Revisión herida quirúrgica previa al alta", dose: "Cura", route: "Control", done: false, doneBy: "", doneAt: "" },
      ],
      vitalsLog: [
        { time: "10:00", temp: "38,5", hr: "88", rr: "20", weight: "24,0", note: "Herida limpia y seca. Paseo tranquilo en patio, buen apetito.", by: "Dra. Marta Gómez" },
      ],
    },
    {
      id: "H-2026-0039",
      cageId: "cage-j1",
      petId: "pet1",
      clientId: "cli1",
      vet: "Dra. Marta Gómez",
      admittedAt: "12 dic 2026 · 10:15",
      expectedDischarge: "13 dic 2026",
      dischargedAt: "13 dic 2026 · 18:00",
      status: "Alta médica",
      reason: "Gastroenteritis aguda con deshidratación moderada · Fluidoterapia 24 h",
      fluidRate: "Ringer Lactato 40 ml/h (retirada al alta)",
      dietPlan: "Dieta gastrointestinal digestiva 5 días",
      estimatedDailyRate: 58.0,
      treatments: [
        { id: "tr-11", time: "11:00", label: "Maropitant IV + Omeprazol", dose: "Según protocolo", route: "IV", done: true, doneBy: "Dra. Marta Gómez", doneAt: "11:05" },
      ],
      vitalsLog: [
        { time: "17:30", temp: "38,4", hr: "92", rr: "22", weight: "18,4", note: "Alta médica con tolerancia digestiva completa.", by: "Dra. Marta Gómez" },
      ],
    },
  ],
  cashSession: {
    id: "CAJA-2026-1217",
    date: "17 dic 2026",
    dateIso: "2026-12-17",
    shiftNumber: 1,
    openedAt: "09:00",
    openedBy: "Carmen Ruiz",
    openingFloat: 150.0,
    isOpen: true,
    nextDayFloat: 150.0,
    movements: [
      { id: "mov-1", dateIso: "2026-12-17", time: "09:00", type: "opening", method: "Efectivo", label: "Fondo de cambio inicial en cajón", clientName: "Clínica veterinaria El Rocho", docRef: "", amount: 150.0, by: "Carmen Ruiz" },
      { id: "mov-2", dateIso: "2026-12-17", time: "09:35", type: "payment", method: "Efectivo", label: "Cobro factura F-2026-1039 · Vacunación Thor", clientName: "Andrés Salgado", docRef: "F-2026-1039", amount: 66.5, by: "Carmen Ruiz" },
      { id: "mov-3", dateIso: "2026-12-17", time: "10:15", type: "payment", method: "Tarjeta", label: "Venta mostrador champú dermatológico · V-2026-088", clientName: "Cliente de paso", docRef: "F-2026-1041", amount: 21.8, by: "Carmen Ruiz" },
      { id: "mov-4", dateIso: "2026-12-17", time: "10:45", type: "payment", method: "Tarjeta", label: "Cobro consulta y perfil renal · Misu", clientName: "Elena Navarro", docRef: "F-2026-1040", amount: 140.0, by: "Carmen Ruiz" },
      { id: "mov-5", dateIso: "2026-12-17", time: "11:50", type: "payment", method: "Efectivo", label: "Cobro peluquería felina · Misu", clientName: "Elena Navarro", docRef: "FP-2026-017", amount: 42.0, by: "Carmen Ruiz" },
      { id: "mov-6", dateIso: "2026-12-17", time: "12:40", type: "payment", method: "Tarjeta", label: "Cobro deslanado · Thor", clientName: "Andrés Salgado", docRef: "FP-2026-018", amount: 38.0, by: "Carmen Ruiz" },
      { id: "mov-7", dateIso: "2026-12-17", time: "13:15", type: "cash_out", method: "Efectivo", label: "Pago mensajería urgente de muestras (laboratorio)", clientName: "Envialia Clínicas", docRef: "", amount: -18.0, by: "Carmen Ruiz" },
      { id: "mov-8", dateIso: "2026-12-17", time: "17:20", type: "payment", method: "Tarjeta", label: "Pago a cuenta analítica y reserva limpieza bucal · Otto", clientName: "Hugo Ramos", docRef: "F-2026-1037", amount: 50.0, by: "Carmen Ruiz" },
    ],
  },
  pendingCashMovements: [],
  cashClosings: [
    {
      id: "CIERRE-2026-1216",
      date: "16 dic 2026",
      dateIso: "2026-12-16",
      closedAtDateIso: "2026-12-16",
      closedAt: "20:10",
      closedBy: "Carmen Ruiz",
      openingFloat: 150.0,
      cashIn: 184.5,
      cashOut: 0.0,
      expectedCash: 334.5,
      countedCash: 334.5,
      diff: 0.0,
      cardTotal: 312.0,
      otherTotal: 65.0,
      totalCollected: 561.5,
      leftForNextDay: 150.0,
      withdrawn: 184.5,
      cardChecked: true,
      otherChecked: true,
      closingMode: "normal",
      isDeferred: false,
      note: "Caja cuadrada sin incidencias. Sobre guardado en caja fuerte.",
    },
    {
      id: "CIERRE-2026-1215",
      date: "15 dic 2026",
      dateIso: "2026-12-15",
      closedAtDateIso: "2026-12-15",
      closedAt: "20:05",
      closedBy: "Dra. Marta Gómez",
      openingFloat: 150.0,
      cashIn: 128.0,
      cashOut: 12.5,
      expectedCash: 265.5,
      countedCash: 265.0,
      diff: -0.5,
      cardTotal: 274.0,
      otherTotal: 40.0,
      totalCollected: 442.0,
      leftForNextDay: 150.0,
      withdrawn: 115.0,
      cardChecked: true,
      otherChecked: false,
      closingMode: "normal",
      isDeferred: false,
      note: "Pequeña diferencia de 0,50 € en monedas de cambio.",
    },
  ],
  serviceTypes: [
    { id: "st-con", name: "Consultas", prefix: "CON", activityId: "vet" },
    { id: "st-pre", name: "Medicina preventiva", prefix: "PRE", activityId: "vet" },
    { id: "st-img", name: "Diagnóstico por imagen", prefix: "IMG", activityId: "vet" },
    { id: "st-lab", name: "Laboratorio y análisis", prefix: "LAB", activityId: "vet" },
    { id: "st-cir", name: "Cirugía y anestesia", prefix: "CIR", activityId: "vet" },
    { id: "st-cur", name: "Curas y procedimientos", prefix: "CUR", activityId: "vet" },
    { id: "st-hos", name: "Hospitalización", prefix: "HOS", activityId: "vet" },
    { id: "st-pel", name: "Peluquería y bienestar", prefix: "PEL", activityId: "grooming" },
  ],
  services: [
    // 1. Consultas
    { id: "srv1", code: "CON-01", name: "Consulta clínica general", type: "Consultas", duration: 30, pvp: 38.0, shelterPvp: 24.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Exploración física completa, anamnesis, valoración clínica y pauta terapéutica." },
    { id: "srv2", code: "CON-02", name: "Revisión de seguimiento", type: "Consultas", duration: 20, pvp: 22.0, shelterPvp: 15.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Control de evolución dentro de los 15 días posteriores a consulta o cirugía." },
    { id: "srv3", code: "CON-03", name: "Consulta de especialidad (dermatología / cardio / oftalmo)", type: "Consultas", duration: 45, pvp: 58.0, shelterPvp: 42.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Consulta monográfica con estudio dirigido y plan diagnóstico especializado." },
    { id: "srv4", code: "CON-04", name: "Consulta de urgencia", type: "Consultas", duration: 30, pvp: 65.0, shelterPvp: 45.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Atención preferente sin cita previa y estabilización inicial del paciente." },
    // 2. Medicina preventiva
    { id: "srv5", code: "PRE-01", name: "Vacunación polivalente canina / trivalente felina", type: "Medicina preventiva", duration: 20, pvp: 42.0, shelterPvp: 26.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Incluye exploración previa vacunal, dosis biológica y registro en cartilla/pasaporte." },
    { id: "srv6", code: "PRE-02", name: "Vacunación antirrábica oficial", type: "Medicina preventiva", duration: 15, pvp: 28.0, shelterPvp: 18.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Aplicación de vacuna antirrábica, sellado oficial y comunicación al registro autonómico." },
    { id: "srv7", code: "PRE-03", name: "Implantación de microchip + alta RIAC", type: "Medicina preventiva", duration: 15, pvp: 38.0, shelterPvp: 25.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Transpondedor ISO homologado, lectura de verificación y alta en base de datos oficial." },
    { id: "srv8", code: "PRE-04", name: "Emisión de pasaporte europeo", type: "Medicina preventiva", duration: 15, pvp: 22.0, shelterPvp: 16.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Expedición y cumplimentación del pasaporte UE para desplazamientos de animales de compañía." },
    { id: "srv9", code: "PRE-05", name: "Certificado oficial de salud / viaje", type: "Medicina preventiva", duration: 20, pvp: 35.0, shelterPvp: null, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Exploración clínica y emisión de certificado veterinario oficial (no incluye tasas)." },
    // 3. Diagnóstico por imagen
    { id: "srv10", code: "IMG-01", name: "Radiografía digital (2 proyecciones)", type: "Diagnóstico por imagen", duration: 30, pvp: 65.0, shelterPvp: 45.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Estudio radiográfico digital directo en dos proyecciones ortogonales con informe." },
    { id: "srv11", code: "IMG-02", name: "Ecografía abdominal completa", type: "Diagnóstico por imagen", duration: 40, pvp: 68.0, shelterPvp: 48.0, iva: 21, requiresVet: true, requiresConsent: false, active: true, notes: "Valoración ecográfica completa de órganos abdominales e informe escrito con imágenes." },
    // 4. Laboratorio y análisis
    { id: "srv12", code: "LAB-01", name: "Panel bioquímico básico + Hemograma", type: "Laboratorio y análisis", duration: 20, pvp: 54.0, shelterPvp: 38.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Extracción sanguínea y procesamiento en laboratorio interno con resultado en consulta." },
    { id: "srv13", code: "LAB-02", name: "Test rápido serológico (Leishmania / FeLV-FIV)", type: "Laboratorio y análisis", duration: 15, pvp: 28.0, shelterPvp: 19.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Inmunocromatografía rápida en clínica con lectura en 10 minutos." },
    { id: "srv14", code: "LAB-03", name: "Urianálisis completo + sedimento", type: "Laboratorio y análisis", duration: 20, pvp: 32.0, shelterPvp: 22.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Tira reactiva, densidad urinaria por refractometría y microscopía de sedimento." },
    // 5. Cirugía y anestesia
    { id: "srv15", code: "CIR-01", name: "Esterilización felina (orquiectomía / OVH)", type: "Cirugía y anestesia", duration: 60, pvp: 145.0, shelterPvp: 85.0, iva: 21, requiresVet: true, requiresConsent: true, active: true, notes: "Incluye anestesia inhalatoria, monitorización, analgesia perioperatoria y revisión de puntos." },
    { id: "srv16", code: "CIR-02", name: "Esterilización canina (< 20 kg)", type: "Cirugía y anestesia", duration: 90, pvp: 230.0, shelterPvp: 140.0, iva: 21, requiresVet: true, requiresConsent: true, active: true, notes: "Quirófano, anestesia inhalatoria con monitorización multiparamétrica y hospitalización de día." },
    { id: "srv17", code: "CIR-03", name: "Limpieza bucal con ultrasonidos y pulido", type: "Cirugía y anestesia", duration: 60, pvp: 135.0, shelterPvp: 95.0, iva: 21, requiresVet: true, requiresConsent: true, active: true, notes: "Anestesia general inhalatoria, profilaxis dental ultrasónica y pulido dental (extracciones aparte)." },
    // 6. Curas y procedimientos
    { id: "srv18", code: "CUR-01", name: "Cura y vendaje de extremidad", type: "Curas y procedimientos", duration: 20, pvp: 24.0, shelterPvp: 16.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Lavado antiséptico, material de cura estéril y vendaje cohesivo protector." },
    { id: "srv19", code: "CUR-02", name: "Corte de uñas y vaciado de glándulas anales", type: "Curas y procedimientos", duration: 15, pvp: 16.0, shelterPvp: 10.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Realizable por ATV en sala de curas sin necesidad de consulta veterinaria." },
    // 7. Hospitalización
    { id: "srv20", code: "HOS-01", name: "Estancia hospitalaria estándar (24 h)", type: "Hospitalización", duration: 0, pvp: 58.0, shelterPvp: 38.0, iva: 21, requiresVet: true, requiresConsent: true, active: true, notes: "Alojamiento en jaula/box climatizado, monitorización de constantes, paseos y alimentación básica." },
    { id: "srv21", code: "HOS-02", name: "Hospitalización UCI / vigilancia intensiva (24 h)", type: "Hospitalización", duration: 0, pvp: 95.0, shelterPvp: 68.0, iva: 21, requiresVet: true, requiresConsent: true, active: true, notes: "Box con oxigenoterapia/calor controlado, bomba de infusión continua y control horario." },
    // 8. Peluquería y bienestar
    { id: "srv22", code: "PEL-01", name: "Baño terapéutico dermatológico + secado", type: "Peluquería y bienestar", duration: 45, pvp: 34.0, shelterPvp: 24.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Baño con champú medicado pautado, tiempo de contacto 10 min y secado templado." },
    { id: "srv23", code: "PEL-02", name: "Peluquería completa canina (baño + corte)", type: "Peluquería y bienestar", duration: 90, pvp: 45.0, shelterPvp: 30.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Baño hidratante, cepillado, corte a tijera/máquina, limpieza de oídos y corte de uñas." },
    { id: "srv24", code: "PEL-03", name: "Baño higiénico y cepillado (perro pequeño < 10 kg)", type: "Peluquería y bienestar", duration: 45, pvp: 24.0, shelterPvp: 18.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Baño con cosmética suave adaptada al manto, secado, cepillado y perfume hipoalergénico." },
    { id: "srv25", code: "PEL-04", name: "Baño higiénico y cepillado (perro mediano / grande)", type: "Peluquería y bienestar", duration: 60, pvp: 34.0, shelterPvp: 24.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Baño profundo, acondicionador, expulsado de agua, secado y cepillado completo." },
    { id: "srv26", code: "PEL-05", name: "Corte a tijera / arreglo de raza", type: "Peluquería y bienestar", duration: 90, pvp: 52.0, shelterPvp: null, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Baño previo, moldeado a tijera según estándar o preferencia del cliente y acabado de patas y cara." },
    { id: "srv27", code: "PEL-06", name: "Deslanado y retirada de subpelo", type: "Peluquería y bienestar", duration: 60, pvp: 38.0, shelterPvp: 26.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Baño desprendedor de muda, expulsado a presión y cepillado con carda/rake para razas de doble capa." },
    { id: "srv28", code: "PEL-07", name: "Peluquería felina (cepillado, desenredado e higiene)", type: "Peluquería y bienestar", duration: 60, pvp: 42.0, shelterPvp: 28.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Manejo cat-friendly de bajo estrés, desenredado, corte de uñas y limpieza ocular/auricular." },
    { id: "srv29", code: "PEL-08", name: "Corte higiénico parcial (almohadillas, zona perianal y ojos)", type: "Peluquería y bienestar", duration: 25, pvp: 18.0, shelterPvp: 12.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Despeje higiénico de almohadillas, ingles, zona perianal y contorno ocular entre baños." },
    { id: "srv30", code: "PEL-09", name: "Corte de uñas y limpieza auricular de peluquería", type: "Peluquería y bienestar", duration: 15, pvp: 14.0, shelterPvp: 9.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Recorte y limado de uñas, depilación suave del canal externo si procede y limpiador ótico." },
    { id: "srv31", code: "PEL-10", name: "Suplemento por nudos / manto muy enredado", type: "Peluquería y bienestar", duration: 30, pvp: 15.0, iva: 21, requiresVet: false, requiresConsent: false, active: true, notes: "Tiempo adicional y mascarilla desenredante intensiva para mantos con nudos severos o apelmazados." },
  ],
  tariffs: [
    {
      id: "tariff-general",
      name: "Tarifa general (PVP)",
      isDefault: true,
      active: true,
      notes: "Tarifa estándar al público (PVP con impuestos incluidos). Se aplica por defecto a los clientes sin tarifa especial asignada.",
      areaRules: [],
      itemRules: [],
    },
    {
      id: "tariff-protectoras",
      name: "Protectoras y refugios",
      isDefault: false,
      active: true,
      notes: "Convenio para protectoras, refugios y colonias felinas: 30 % en servicios veterinarios y peluquería, 15 % en medicamentos, 10 % en productos y precios fijos pactados en consultas, vacunas, microchip, esterilización y hospitalización.",
      areaRules: [
        { area: "vet", mode: "percent", value: 30 },
        { area: "grooming", mode: "percent", value: 30 },
        { area: "med", mode: "percent", value: 15 },
        { area: "prod", mode: "percent", value: 10 },
      ],
      itemRules: [
        { kind: "service", itemId: "srv1", mode: "fixed_price", value: 24.0 },
        { kind: "service", itemId: "srv2", mode: "fixed_price", value: 15.0 },
        { kind: "service", itemId: "srv5", mode: "fixed_price", value: 26.0 },
        { kind: "service", itemId: "srv6", mode: "fixed_price", value: 18.0 },
        { kind: "service", itemId: "srv7", mode: "fixed_price", value: 25.0 },
        { kind: "service", itemId: "srv8", mode: "fixed_price", value: 16.0 },
        { kind: "service", itemId: "srv15", mode: "fixed_price", value: 85.0 },
        { kind: "service", itemId: "srv16", mode: "fixed_price", value: 140.0 },
        { kind: "service", itemId: "srv20", mode: "fixed_price", value: 38.0 },
        { kind: "service", itemId: "srv21", mode: "fixed_price", value: 68.0 },
      ],
    },
    {
      id: "tariff-equipo",
      name: "Familiares y personal",
      isDefault: false,
      active: true,
      notes: "Tarifa interna para personal del centro y familiares directos: 20 % en servicios veterinarios y peluquería, 15 % en medicamentos y tienda.",
      areaRules: [
        { area: "vet", mode: "percent", value: 20 },
        { area: "grooming", mode: "percent", value: 20 },
        { area: "med", mode: "percent", value: 15 },
        { area: "prod", mode: "percent", value: 15 },
      ],
      itemRules: [],
    },
  ],
  supplierTypes: [
    { id: "supt-med", name: "Medicamentos / Distribuidor" },
    { id: "supt-ali", name: "Alimentación y tienda" },
    { id: "supt-mat", name: "Material clínico y fungibles" },
    { id: "supt-lab", name: "Laboratorio externo" },
    { id: "supt-ser", name: "Servicios y mensajería" },
    { id: "supt-gas", name: "Gastos generales y suministros" },
  ],
  suppliers: [
    {
      id: "sup1",
      name: "Distrivet · Covetrus",
      legalName: "Distrivet S.A.",
      cif: "A08123457",
      foreignId: false,
      types: ["Medicamentos / Distribuidor", "Material clínico y fungibles"],
      contactName: "Marcos Delgado",
      phone: "935 860 120",
      phone2: "610 482 119",
      email: "pedidos@distrivet-demo.es",
      ordersEmail: "facturacion@distrivet-demo.es",
      website: "https://tienda.distrivet.es",
      address: "Pol. Ind. Can Roqueta, C/ Ca n'Alzina 14",
      postalCode: "08202",
      city: "Sabadell",
      province: "Barcelona",
      country: "España",
      paymentMethod: "Recibo domiciliado (SEPA)",
      paymentTerms: "30 días fecha factura",
      iban: "ES12 2100 0418 4502 0005 1332",
      applyIrpf: false,
      irpfRate: 0,
      minOrder: 120.0,
      deliveryDays: "24 h (corte 17:30)",
      active: true,
      notes: "Distribuidor principal de fármacos veterinarios, vacunas (cadena de frío) y estupefacientes con vale oficial.",
    },
    {
      id: "sup2",
      name: "Centauro Veterinaria",
      legalName: "Centauro Distribución Veterinaria S.L.",
      cif: "B61482014",
      foreignId: false,
      types: ["Medicamentos / Distribuidor", "Alimentación y tienda"],
      contactName: "Nuria Campos",
      phone: "937 121 440",
      phone2: "628 390 511",
      email: "comercial@centauro-demo.es",
      ordersEmail: "pedidos@centauro-demo.es",
      website: "https://shop.centauro.es",
      address: "Av. de la Industria 28, Nave 4",
      postalCode: "28906",
      city: "Getafe",
      province: "Madrid",
      country: "España",
      paymentMethod: "Recibo domiciliado (SEPA)",
      paymentTerms: "30 días fecha factura",
      iban: "ES48 0049 1500 0512 3456 7892",
      applyIrpf: false,
      irpfRate: 0,
      minOrder: 90.0,
      deliveryDays: "24 h",
      active: true,
      notes: "Fármacos CIMAVet, antiparasitarios, higiene dermatológica y accesorios postquirúrgicos.",
    },
    {
      id: "sup3",
      name: "Royal Canin Ibérica",
      legalName: "Royal Canin Ibérica S.A.",
      cif: "A28391043",
      foreignId: false,
      types: ["Alimentación y tienda"],
      contactName: "Beatriz Soler",
      phone: "913 758 200",
      phone2: "649 201 883",
      email: "clinicas@royalcanin-demo.es",
      ordersEmail: "pedidos.vet@royalcanin-demo.es",
      website: "https://portal.royalcanin.es",
      address: "Vía de los Poblados 1, Edif. B",
      postalCode: "28033",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      paymentMethod: "Transferencia bancaria",
      paymentTerms: "30 días fecha factura",
      iban: "ES77 0182 2370 4102 0154 8810",
      applyIrpf: false,
      irpfRate: 0,
      minOrder: 150.0,
      deliveryDays: "24–48 h",
      active: true,
      notes: "Dietas veterinarias de prescripción (Renal, Gastrointestinal, Urinary) y nutrición clínica.",
    },
    {
      id: "sup4",
      name: "B. Braun VetCare",
      legalName: "B. Braun VetCare S.A.",
      cif: "A08092744",
      foreignId: false,
      types: ["Material clínico y fungibles", "Medicamentos / Distribuidor"],
      contactName: "Óscar Peña",
      phone: "935 866 200",
      phone2: "",
      email: "vetcare@bbraun-demo.es",
      ordersEmail: "pedidos.vetcare@bbraun-demo.es",
      website: "https://www.bbraun-vetcare.es",
      address: "Carretera de Terrassa 121",
      postalCode: "08191",
      city: "Rubí",
      province: "Barcelona",
      country: "España",
      paymentMethod: "Recibo domiciliado (SEPA)",
      paymentTerms: "30 días fecha factura",
      iban: "ES61 0081 0052 0900 0144 9201",
      applyIrpf: false,
      irpfRate: 0,
      minOrder: 100.0,
      deliveryDays: "24–48 h",
      active: true,
      notes: "Suturas quirúrgicas, fungibles estériles, sistemas de fluidoterapia y anestesia hospitalaria.",
    },
    {
      id: "sup5",
      name: "IDEXX Laboratorios",
      legalName: "IDEXX Laboratorios S.L.",
      cif: "B62849104",
      foreignId: false,
      types: ["Laboratorio externo"],
      contactName: "Raquel Lozano",
      phone: "934 142 608",
      phone2: "600 912 440",
      email: "soporte@idexx-demo.es",
      ordersEmail: "facturacion@idexx-demo.es",
      website: "https://www.vetconnectplus.com",
      address: "C/ Plom 2–8, Zona Franca",
      postalCode: "08038",
      city: "Barcelona",
      province: "Barcelona",
      country: "España",
      paymentMethod: "Recibo domiciliado (SEPA)",
      paymentTerms: "Fin de mes",
      iban: "ES90 2100 3012 9102 0019 4820",
      applyIrpf: false,
      irpfRate: 0,
      minOrder: 0,
      deliveryDays: "Recogida diaria 18:30",
      active: true,
      notes: "Analíticas de referencia, histopatología, PCR y reactivos de analizadores internos.",
    },
    {
      id: "sup6",
      name: "Envialia Clínicas",
      legalName: "Envialia Transporte Sanitario S.L.",
      cif: "B84910256",
      foreignId: false,
      types: ["Servicios y mensajería"],
      contactName: "David Herrera",
      phone: "914 820 315",
      phone2: "",
      email: "rutas@envialia-demo.es",
      ordersEmail: "facturas@envialia-demo.es",
      website: "",
      address: "C/ Sierra de Guadarrama 12",
      postalCode: "28830",
      city: "San Fernando de Henares",
      province: "Madrid",
      country: "España",
      paymentMethod: "Contado / Efectivo",
      paymentTerms: "Al contado",
      iban: "",
      applyIrpf: false,
      irpfRate: 0,
      minOrder: 0,
      deliveryDays: "Urgente mismo día",
      active: true,
      notes: "Envío urgente refrigerado de muestras biológicas y recogida de paquetería de clínica.",
    },
    {
      id: "sup7",
      name: "Iberdrola Energía Clínica",
      legalName: "Iberdrola Clientes S.A.U.",
      cif: "A95075578",
      foreignId: false,
      types: ["Gastos generales y suministros"],
      contactName: "Atención Empresas",
      phone: "900 225 235",
      phone2: "",
      email: "empresas@iberdrola-demo.es",
      ordersEmail: "facturacion@iberdrola-demo.es",
      website: "https://www.iberdrola.es",
      address: "Plaza Euskadi 5",
      postalCode: "48009",
      city: "Bilbao",
      province: "Vizcaya",
      country: "España",
      paymentMethod: "Recibo domiciliado (SEPA)",
      paymentTerms: "Al contado",
      iban: "",
      applyIrpf: false,
      irpfRate: 0,
      minOrder: 0,
      deliveryDays: "Suministro mensual",
      active: true,
      notes: "Suministro eléctrico de local clínico y climatización de hospitalización.",
    },
    {
      id: "sup8",
      name: "Asesoría Fiscal VetGest",
      legalName: "VetGest Asesores Tributarios S.L.",
      cif: "B28741924",
      foreignId: false,
      types: ["Gastos generales y suministros"],
      contactName: "Lucía Méndez (Fiscalista)",
      phone: "915 440 820",
      phone2: "",
      email: "fiscal@vetgest-demo.es",
      ordersEmail: "administracion@vetgest-demo.es",
      website: "",
      address: "C/ O'Donnell 32, 3º Izq.",
      postalCode: "28009",
      city: "Madrid",
      province: "Madrid",
      country: "España",
      paymentMethod: "Transferencia bancaria",
      paymentTerms: "Fin de mes",
      iban: "ES33 0075 0103 0106 0041 9920",
      applyIrpf: true,
      irpfRate: 15,
      minOrder: 0,
      deliveryDays: "Cuota mensual",
      active: true,
      notes: "Contabilidad, presentación de modelos AEAT, nóminas y asesoría laboral de la clínica.",
    },
  ],
};

// Solo en la semilla inicial: los borradores de ejemplo tienen visitas individuales trazables.
for (const [id, petId, draftId, positions, type, time] of [
  ['V-2026-0409','pet6','draft-visit-V-2026-0409',[0],'Cirugía programada','09:00'],
  ['V-2026-0410','pet5','draft-visit-V-2026-0410',[0],'Identificación','09:15'],
  ['V-2026-0411','pet7','draft-visit-V-2026-0411',[0],'Analítica','09:30'],
  ['V-2026-0412','pet8','draft-2',[0,1],'Diagnóstico por imagen','09:45'],
]) {
  const draft = CANONICAL_SEED.invoices.find(doc => doc.id === draftId);
  const concepts = positions.map(pos => {
    const item = draft.items[pos];
    return { id: id + '-' + pos, kind: 'Servicio', name: item.desc, qty: item.qty, unitPrice: item.unitPrice, iva: item.iva };
  });
  CANONICAL_SEED.visits.push({ id, petId, clientId: draft.ownerClientId, payerClientId: draft.payerClientId,
    date: draft.date, time, type, reason: concepts[0].name, status: 'Finalizada', vet: 'Dra. Marta Gómez',
    concepts, tests: [], prescriptions: [], billingStatus: 'Borrador', invoiceId: draftId,
    total: concepts.reduce((sum,c) => sum + c.qty*c.unitPrice,0) });
}

export function renderHead(pageTitle) {
  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${pageTitle} — VetElRocho</title>
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23004F88'/%3E%3Cpath d='M16 6v20M6 16h20' stroke='white' stroke-width='6'/%3E%3C/svg%3E" />
    <script src="../../tailwind.config.js?v=blue1"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@600;700&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@600&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet" />
    <style>
      .material-symbols-outlined {
        display: inline-block;
        width: 1em;
        height: 1em;
        line-height: 1 !important;
        box-sizing: content-box;
        overflow: hidden;
        white-space: nowrap;
        direction: ltr;
        vertical-align: middle;
        font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
      }
      .sidebar-collapsed .nav-label { display: none; }
      .sidebar-collapsed .nav-item { justify-content: center; padding-left: 0; padding-right: 0; }
      .brand-wrap a.brand-wide { width: 100%; flex-direction: column; gap: 2px; }
      .brand-wrap .brand-wide img { width: 100%; height: 30px; }
      .brand-wrap .brand-wide .brand-label { display: block; max-width: 100%; white-space: nowrap; text-overflow: ellipsis; font-size: 13px; line-height: 16px; }
      .sidebar-collapsed .brand-wrap .brand-label { display: none; }
      .sidebar-collapsed .brand-wrap .brand-wide img { width: 48px; }
      .brand-wrap .brand-label { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; text-wrap: balance; font-size: 15px; line-height: 20px; font-weight: 700; }
      .brand-wrap img { width: 40px; height: 40px; object-fit: contain; flex: none; }
      .brand-wrap { padding-inline: 12px; }
      .brand-wrap.brand-only { padding-inline: 0; justify-content: center; }
      .brand-wrap.brand-only a, .brand-wrap.brand-only img { width: 100%; height: 100%; justify-content: center; }
      .brand-wrap.brand-only .brand-label { display: none; }
      .sidebar-collapsed .brand-wrap { justify-content: center; padding-left: 0; padding-right: 0; }
      .sidebar-collapsed .nav-submenu-indent { margin-left: 0; padding-left: 0; border-left-width: 0; }
      .modal-surface { transition: opacity 180ms cubic-bezier(0.2, 0, 0, 1); }
      [hidden] { display: none !important; }
      :is(#sale-delete-btn,#se-delete-draft-btn,#sale-checkout-btn,#se-checkout-btn,#delete-draft-btn,#emit-invoice-btn,#side-checkout-btn,#create-invoice-btn,#se-gen-invoice-btn,#sale-gen-invoice-btn,#delete-visit-btn,#add-concept-form button,[data-del-con]):disabled { opacity:.45; cursor:not-allowed; }
      .visually-hidden { position: absolute !important; clip-path: inset(50%) !important; overflow: hidden !important; width: 1px !important; height: 1px !important; margin: -1px !important; padding: 0 !important; border: 0 !important; white-space: nowrap !important; }
      :is(input, select, textarea):is(:user-invalid, [aria-invalid="true"]) { border-color: #BA1A1A !important; background-color: #FEF2F2 !important; }
      .bg-status-inasistencia-bg { background-color: #FFE4DA; }
      .text-status-inasistencia-fg { color: #7F4025; }
      .status-inasistencia { background-color: #FFE4DA; color: #7F4025; }
      dialog:modal { overscroll-behavior: contain; }
      dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }
      dialog.vet-discount-dialog { margin: auto; padding: 0; width: min(500px, 94vw); max-height: 92dvh; border: 1px solid #d7e2ee; border-radius: 12px; background: #ffffff; color: #1b2d40; box-shadow: 0 20px 64px rgba(15, 34, 58, 0.26); overflow: hidden; }
      dialog.vet-discount-dialog[open] { display: flex; flex-direction: column; }
      dialog.vet-discount-dialog::backdrop { background: rgba(18, 38, 63, 0.44); }
      .ldm-seg-btn[aria-pressed="true"] { background: #ffffff; color: #004F88; box-shadow: 0 1px 2px rgba(15, 34, 58, 0.10); font-weight: 600; }
      .ldm-chip[aria-pressed="true"] { background: #004F88; color: #ffffff; border-color: #004F88; font-weight: 600; }
      .ldm-chip:hover:not([aria-pressed="true"]) { background: #edf5ff; border-color: #6292c6; color: #004F88; }
    </style>
  </head>`;
}

export function renderSidebar(activeKey) {
  const items = [
    { key: "agenda", label: "Agenda", icon: "calendar_month", href: "../agenda-principal/AgendaPrincipal.html" },
    { key: "clientes", label: "Clientes", icon: "group", href: "../clientes/Clientes.html" },
    { key: "mascotas", label: "Mascotas", icon: "pets", href: "../mascotas/Mascotas.html" },
    { key: "hospitalizacion", label: "Hospitalización", icon: "local_hospital", href: "../hospitalizacion/Hospitalizacion.html" },
    { key: "consultas", label: "Consultas", icon: "medical_information", href: "../consultas/Consultas.html" },
    { key: "peluqueria", label: "Peluquería", icon: "content_cut", href: "../peluqueria/Peluqueria.html", activityId: "grooming" },
    { key: "ventas", label: "Ventas", icon: "point_of_sale", href: "../ventas/Ventas.html", activityId: "shop" },
    { key: "facturacion", label: "Facturación", icon: "receipt_long", href: "../facturacion/Facturacion.html" },
    { key: "caja", label: "Caja", icon: "account_balance_wallet", href: "../caja/Caja.html" },
  ];

  const renderNavEntry = (item, indent = "            ") => {
    if (item.divider) {
      return `${indent}<div role="separator" class="my-gutter-sm border-t border-light-outline-variant"></div>`;
    }
    if (item.disabled) {
      return `${indent}<span aria-disabled="true" class="nav-item w-full flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded text-light-on-surface-variant opacity-45 cursor-not-allowed select-none text-label-lg">
${indent}  <span class="material-symbols-outlined text-[20px] shrink-0">${item.icon}</span>
${indent}  <span class="nav-label truncate">${item.label}</span>
${indent}</span>`;
    }
    const isActive = item.key === activeKey;
    const cls = isActive
      ? "nav-item w-full flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-secondary-container text-light-on-secondary-container text-label-lg transition-colors duration-state-change"
      : "nav-item w-full flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface text-label-lg transition-colors duration-state-change";
    const aria = isActive ? ' aria-current="page"' : "";
    const actAttr = item.activityId ? ` data-nav-activity="${item.activityId}"` : "";
    const keyAttr = item.key ? ` data-nav-key="${item.key}"` : "";
    const extraBadge = item.key === "caja"
      ? `\n${indent}  <span id="sidebar-cash-alert-dot" hidden class="ml-auto inline-flex items-center justify-center min-w-[10px] h-[10px] rounded-full bg-status-waiting-fg text-white text-[10px] font-mono font-semibold shrink-0" aria-label="Caja con atención pendiente"></span>`
      : "";
    return `${indent}<a href="${item.href}"${aria}${actAttr}${keyAttr} class="${cls}">
${indent}  <span class="material-symbols-outlined text-[20px] shrink-0">${item.icon}</span>
${indent}  <span class="nav-label truncate">${item.label}</span>${extraBadge}
${indent}</a>`;
  };

  const navHtml = items.map((item) => renderNavEntry(item, "            ")).join("\n");

  const isEquipoOpen = activeKey === "personal" || activeKey === "horario" || activeKey === "descanso";
  const isAlmacenOpen = activeKey === "proveedores" || activeKey === "medicamentos" || activeKey === "productos" || activeKey === "stock" || activeKey === "gastos";
  const isConfigOpen = activeKey === "clinica" || activeKey === "servicios" || activeKey === "tarifas" || activeKey === "razas" || activeKey === "usuarios" || activeKey === "avisos" || activeKey === "impuestos" || activeKey === "aplicacion";
  const isMoreOpen = activeKey === "informes" || activeKey === "lote" || isEquipoOpen || isAlmacenOpen || isConfigOpen;

  const renderSubmenuAccordion = ({ idPrefix, label, icon, items: subItems, open = false, muted = false }) => {
    const subHtml = subItems.map((item) => renderNavEntry(item, "                    ")).join("\n");
    const stateCls = muted
      ? "text-light-on-surface-variant opacity-55 hover:opacity-85 hover:bg-light-surface-container-low"
      : `${open ? "text-light-on-surface font-medium" : "text-light-on-surface-variant"} hover:bg-light-surface-container-low hover:text-light-on-surface`;
    return `                <div id="${idPrefix}-wrap">
                  <button type="button" id="${idPrefix}-btn" aria-expanded="${open ? "true" : "false"}" aria-controls="${idPrefix}-submenu" class="nav-item w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded ${stateCls} text-label-lg transition-colors duration-state-change">
                    <span class="flex items-center gap-gutter-md min-w-0">
                      <span class="material-symbols-outlined text-[20px] shrink-0">${icon}</span>
                      <span class="nav-label truncate">${label}</span>
                    </span>
                    <span id="${idPrefix}-chevron" class="nav-label material-symbols-outlined text-[18px] shrink-0">${open ? "expand_less" : "expand_more"}</span>
                  </button>
                  <div id="${idPrefix}-submenu" ${open ? "" : "hidden"} class="nav-submenu-indent mt-gutter-xs ml-3 pl-2 border-l border-light-outline-variant space-y-gutter-xs">
${subHtml}
                  </div>
                </div>`;
  };

  const equipoItems = [
    { key: "personal", label: "Personal", icon: "person", href: "../equipo-personal/EquipoPersonal.html" },
    { key: "horario", label: "Horario", icon: "schedule", href: "../equipo-horario/EquipoHorario.html" },
    { key: "descanso", label: "Descanso", icon: "event_available", href: "../equipo-descanso/EquipoDescanso.html" },
  ];

  const almacenItems = [
    { key: "proveedores", label: "Proveedores", icon: "local_shipping", href: "../proveedores/Proveedores.html" },
    { key: "medicamentos", label: "Medicamentos", icon: "medication", href: "../medicamentos/Medicamentos.html" },
    { key: "productos", label: "Productos", icon: "inventory_2", href: "../productos/Productos.html" },
    { key: "stock", label: "Stock", icon: "inventory", href: "../stock/Stock.html" },
    { key: "gastos", label: "Gastos", icon: "request_quote", href: "../gastos/Gastos.html" },
  ];

  const configItems = [
    { key: "clinica", label: "Clínica", icon: "storefront", href: "../configuracion-clinica/ConfiguracionClinica.html" },
    { key: "servicios", label: "Servicios", icon: "medical_services", href: "../servicios/Servicios.html" },
    { key: "tarifas", label: "Tarifas", icon: "sell", href: "../tarifas/Tarifas.html" },
    { key: "razas", label: "Razas", icon: "cruelty_free", href: "../configuracion-razas/ConfiguracionRazas.html" },
    { divider: true },
    { key: "usuarios", label: "Usuarios", icon: "manage_accounts", href: "../configuracion-usuarios/ConfiguracionUsuarios.html" },
    { key: "avisos", label: "Avisos", icon: "notifications_active", href: "../configuracion-avisos/ConfiguracionAvisos.html" },
    { key: "impuestos", label: "Impuestos", icon: "percent", href: "../configuracion-impuestos/ConfiguracionImpuestos.html" },
    { key: "aplicacion", label: "Aplicación", icon: "settings_applications", href: "../configuracion-aplicacion/ConfiguracionAplicacion.html" },
  ];

  const moreNavHtml = [
    renderNavEntry({ key: "informes", label: "Informes", icon: "bar_chart", href: "../informes/Informes.html" }, "                "),
    renderNavEntry({ key: "lote", label: "Consultas en Lote", icon: "layers", href: "../operacion-lote/OperacionLote.html" }, "                "),
    renderSubmenuAccordion({ idPrefix: "almacen-options", label: "Almacén", icon: "warehouse", items: almacenItems, open: isAlmacenOpen, muted: false }),
    renderSubmenuAccordion({ idPrefix: "equipo-options", label: "Equipo", icon: "badge", items: equipoItems, open: isEquipoOpen, muted: false }),
    renderSubmenuAccordion({ idPrefix: "config-options", label: "Configuración", icon: "tune", items: configItems, open: isConfigOpen, muted: false }),
  ].join("\n");

  return `      <aside id="app-sidebar" class="w-56 shrink-0 h-screen sticky top-0 bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transition-colors duration-state-change relative">
        <div class="flex-1 min-h-0 flex flex-col">
          <div class="brand-wrap h-14 px-gutter-lg border-b border-light-outline-variant flex items-center gap-gutter-sm shrink-0">
            <a href="../agenda-principal/AgendaPrincipal.html" class="flex items-center gap-gutter-sm min-w-0">
              <div class="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  <path d="M12 8V16M8 12H16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
                </svg>
              </div>
              <span class="brand-label font-headline text-light-on-surface tracking-tight min-w-0">VetElRocho</span>
            </a>
          </div>
          <nav aria-label="Navegación principal" class="flex-1 overflow-y-auto p-gutter-sm space-y-gutter-xs">
${navHtml}
            <div id="more-options-divider" class="my-gutter-sm border-t border-light-outline-variant"></div>
            <div id="more-options-wrap">
              <button type="button" id="more-options-btn" aria-expanded="${isMoreOpen ? "true" : "false"}" aria-controls="more-options-submenu" class="nav-item w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface text-label-lg transition-colors duration-state-change">
                <span class="flex items-center gap-gutter-md min-w-0">
                  <span class="material-symbols-outlined text-[20px] shrink-0">apps</span>
                  <span class="nav-label truncate">Más opciones</span>
                </span>
                <span id="more-options-chevron" class="nav-label material-symbols-outlined text-[18px] shrink-0">${isMoreOpen ? "expand_less" : "expand_more"}</span>
              </button>
              <div id="more-options-submenu" ${isMoreOpen ? "" : "hidden"} class="mt-gutter-xs space-y-gutter-xs">
${moreNavHtml}
              </div>
            </div>
          </nav>
        </div>
        <div class="p-gutter-sm border-t border-light-outline-variant space-y-gutter-xs">
          <a href="../configuracion-aplicacion/ConfiguracionAplicacion.html?section=declaracion" id="sidebar-legal-link" title="Información legal y Declaración responsable VERI*FACTU" class="nav-item w-full flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface text-label-md transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[20px] shrink-0">gavel</span>
            <span class="nav-label truncate">Legal · VERI*FACTU</span>
          </a>
          <button type="button" id="toggle-sidebar-btn" aria-label="Contraer menú lateral" class="nav-item w-full flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface text-label-md transition-colors duration-state-change">
            <span id="toggle-sidebar-icon" class="material-symbols-outlined text-[20px] shrink-0">left_panel_close</span>
            <span class="nav-label truncate">Contraer menú</span>
          </button>
        </div>
      </aside>`;
}

export function renderHeader() {
  return `        <header class="h-14 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin grid items-center gap-gutter-md shrink-0" style="grid-template-columns: min(52%,610px) minmax(0,1fr)">
          <div class="min-w-0 relative">
            <form id="global-search-form" role="search" autocomplete="off" class="w-full flex items-center gap-gutter-sm h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20 transition-colors duration-state-change">
              <span class="material-symbols-outlined text-[18px] text-light-outline shrink-0">search</span>
              <input id="global-search-input" type="search" aria-label="Buscar cliente, mascota o teléfono" placeholder="Buscar cliente, mascota o teléfono..." class="w-full bg-transparent border-0 p-0 text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none" />
              <span id="global-search-selected-pill" hidden class="px-gutter-xs py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm shrink-0 max-w-[110px] truncate"></span>
              <span class="px-gutter-xs py-0.5 rounded-sm bg-light-surface-container text-light-outline text-label-sm font-mono shrink-0">Ctrl K</span>
            </form>
            <div id="global-search-results" hidden style="min-width:min(580px, calc(100vw - 32px));width:100%;max-height:calc(100vh - 76px);overflow-y:auto" class="absolute left-0 mt-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 overflow-hidden"></div>
          </div>
          <div class="flex items-center justify-end gap-gutter-sm min-w-0">
            <button type="button" id="header-new-task-btn" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0">
              <span class="material-symbols-outlined text-[18px]">add</span>
              <span>Nueva tarea</span>
            </button>
            <!-- Modal Nueva tarea -->
            <div id="new-task-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
              <div role="dialog" aria-modal="true" aria-labelledby="new-task-modal-title" class="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
                  <div>
                    <h2 id="new-task-modal-title" class="font-headline text-headline-md text-light-on-surface">Nueva tarea</h2>
                    <p class="text-label-md text-light-outline">Asigna una tarea interna a un miembro del equipo de la clínica.</p>
                  </div>
                  <button type="button" id="close-new-task-btn" aria-label="Cerrar nueva tarea" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center">
                    <span class="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
                <form id="new-task-form" class="p-gutter-xl space-y-gutter-md">
                  <div>
                    <label for="nt-staff" class="block text-label-md text-light-on-surface-variant mb-1">Empleado asignado *</label>
                    <select id="nt-staff" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                  </div>
                  <div>
                    <label for="nt-title" class="block text-label-md text-light-on-surface-variant mb-1">Tarea *</label>
                    <input id="nt-title" type="text" required placeholder="Ej. Llamar para confirmar resultado de analítica" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                  </div>
                  <div>
                    <label for="nt-details" class="block text-label-md text-light-on-surface-variant mb-1">Detalles</label>
                    <textarea id="nt-details" rows="3" placeholder="Indicaciones, observaciones o pasos a seguir..." class="w-full p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <div>
                      <span class="block text-label-md text-light-on-surface-variant mb-1">Prioridad *</span>
                      <input type="hidden" id="nt-priority" value="Normal" />
                      <div id="nt-priority-group" role="radiogroup" aria-label="Prioridad de la tarea" class="grid grid-cols-3 gap-1 p-1 rounded bg-light-surface-container-low border border-light-outline-variant">
                        <button type="button" data-prio="Baja" aria-checked="false" role="radio" class="nt-prio-btn h-7 rounded-sm text-label-md text-light-on-surface-variant hover:bg-light-surface-container-lowest transition-colors">Baja</button>
                        <button type="button" data-prio="Normal" aria-checked="true" role="radio" class="nt-prio-btn h-7 rounded-sm text-label-md bg-light-primary text-light-on-primary font-medium transition-colors">Normal</button>
                        <button type="button" data-prio="Urgente" aria-checked="false" role="radio" class="nt-prio-btn h-7 rounded-sm text-label-md text-light-on-surface-variant hover:bg-light-surface-container-lowest transition-colors">Urgente</button>
                      </div>
                    </div>
                    <div>
                      <label for="nt-due-date" class="block text-label-md text-light-on-surface-variant mb-1">Para cuándo *</label>
                      <input id="nt-due-date" type="date" required value="" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      <div class="flex flex-wrap gap-1 mt-1.5">
                        <button type="button" data-quick-offset="0" class="nt-qdate-btn px-2 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface-variant hover:border-light-primary hover:text-light-primary">Hoy</button>
                        <button type="button" data-quick-offset="1" class="nt-qdate-btn px-2 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface-variant hover:border-light-primary hover:text-light-primary">Mañana</button>
                        <button type="button" data-quick-offset="7" class="nt-qdate-btn px-2 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface-variant hover:border-light-primary hover:text-light-primary">+7 días</button>
                      </div>
                    </div>
                  </div>
                  <div class="relative">
                    <div class="flex items-center justify-between mb-1">
                      <label for="nt-client-search" class="text-label-md text-light-on-surface-variant">Cliente <span class="text-light-outline font-normal">(opcional)</span></label>
                      <button type="button" id="nt-client-clear" hidden class="text-label-sm text-light-primary hover:underline">Quitar cliente</button>
                    </div>
                    <div class="relative">
                      <span class="material-symbols-outlined text-[16px] text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">group</span>
                      <input id="nt-client-search" type="search" autocomplete="off" placeholder="Buscar cliente por nombre, apellidos o DNI/CIF..." class="w-full h-9 pl-8 pr-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                    </div>
                    <div id="nt-client-results" hidden class="absolute left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded shadow-sm z-30 divide-y divide-light-outline-variant"></div>
                  </div>
                  <div class="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div class="flex items-center gap-1.5">
                      <button type="button" id="delete-task-btn" hidden class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">delete</span>
                        <span>Eliminar</span>
                      </button>
                      <button type="button" id="reopen-task-btn" hidden class="h-9 px-gutter-md rounded border border-light-primary/40 text-label-md text-light-primary hover:bg-light-secondary-container/40 inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">undo</span>
                        <span>Volver a activar</span>
                      </button>
                    </div>
                    <div class="flex items-center gap-gutter-sm ml-auto">
                      <button type="button" id="cancel-new-task-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Cancelar</button>
                      <button type="submit" id="save-task-submit-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-[18px]">check</span>
                        <span id="save-task-submit-label">Guardar tarea</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
            <!-- Toast de confirmación global -->
            <div id="global-toast" hidden role="status" aria-live="polite" class="fixed bottom-5 right-5 z-50 max-w-sm px-gutter-lg py-gutter-md rounded-md bg-light-on-surface text-light-surface-container-lowest text-body-sm flex items-center gap-gutter-sm shadow-lg">
              <span class="material-symbols-outlined text-[18px] text-light-secondary-container shrink-0">task_alt</span>
              <span id="global-toast-msg"></span>
            </div>

            <div class="relative">
              <button type="button" id="notifications-btn" aria-label="Notificaciones pendientes" aria-expanded="false" aria-controls="notifications-panel" class="relative w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface flex items-center justify-center transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[20px]">notifications</span>
                <span id="notifications-badge" class="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-light-primary text-light-on-primary text-label-sm font-mono">3</span>
              </button>
              <div id="notifications-panel" hidden class="absolute right-0 mt-gutter-sm w-80 bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 overflow-hidden">
                <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
                  <span class="text-title-md text-light-on-surface">Notificaciones</span>
                  <button type="button" id="mark-all-notifs-read" class="text-label-sm text-light-primary hover:underline">Marcar leídas</button>
                </div>
                <ul id="notifications-list" class="divide-y divide-light-outline-variant max-h-80 overflow-y-auto"></ul>
                <div class="px-gutter-lg py-2 border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-2">
                  <a href="../configuracion-avisos/ConfiguracionAvisos.html?tab=internos" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[15px]">tune</span>
                    <span>Configurar avisos</span>
                  </a>
                  <a href="../configuracion-avisos/ConfiguracionAvisos.html?tab=registro" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-outline hover:text-light-primary hover:underline">Registro de envíos</a>
                </div>
              </div>
            </div>
            <div class="h-6 w-px bg-light-outline-variant"></div>
            <div class="relative min-w-0">
              <button type="button" id="header-account-btn" aria-expanded="false" aria-controls="header-account-menu" aria-haspopup="menu" class="flex items-center gap-gutter-sm min-w-0 rounded px-1.5 py-1 hover:bg-light-surface-container-low transition-colors text-left">
                <div id="header-user-initials" class="shrink-0 w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center text-label-md font-semibold">MG</div>
                <div class="leading-tight min-w-0">
                  <p id="header-user-name" class="truncate text-label-lg text-light-on-surface">Dra. Marta Gómez</p>
                  <p id="header-clinic-name" class="truncate text-label-sm text-light-outline">Clínica veterinaria El Rocho</p>
                </div>
                <span class="material-symbols-outlined text-[18px] text-light-outline shrink-0">expand_more</span>
              </button>
              <div id="header-account-menu" hidden role="menu" aria-labelledby="header-account-btn" class="absolute right-0 mt-gutter-sm w-64 bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 overflow-hidden shadow-lg">
                <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low/50 space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <p id="header-account-full-name" class="text-label-lg font-medium text-light-on-surface truncate">Dra. Marta Gómez</p>
                    <span id="header-account-level" class="px-1.5 py-0.5 rounded-sm text-[11px] font-medium bg-light-primary/12 text-light-primary shrink-0">Administrador</span>
                  </div>
                  <p id="header-account-email" class="text-label-sm text-light-outline truncate">marta.gomez@vetelrocho.es</p>
                </div>
                <div class="p-1.5 space-y-0.5">
                  <a href="../configuracion-usuarios/ConfiguracionUsuarios.html?self=1" role="menuitem" class="w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-body-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors">
                    <span class="material-symbols-outlined text-[18px] text-light-primary">shield</span>
                    <span>Mi seguridad</span>
                  </a>
                  <button type="button" id="header-lock-btn" role="menuitem" class="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded text-body-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors">
                    <span class="flex items-center gap-2.5">
                      <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant">lock</span>
                      <span>Bloquear pantalla</span>
                    </span>
                    <kbd class="px-1.5 py-0.5 rounded bg-light-surface-container text-[10px] font-mono text-light-outline">Ctrl+Shift+L</kbd>
                  </button>
                  <div role="separator" class="my-1 border-t border-light-outline-variant"></div>
                  <button type="button" id="header-logout-btn" role="menuitem" class="w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-body-sm text-status-cancelled-fg hover:bg-status-cancelled-bg/50 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">logout</span>
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>`;
}

export function renderCheckoutModalHtml() {
  return `    <!-- Modal reutilizable: Cobro y Deudas (Consulta / Visita · Ventas · Facturación · Clientes) -->
    <div id="checkout-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title" class="w-full max-w-3xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden max-h-[92vh] flex flex-col">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-md shrink-0">
          <div>
            <h2 id="checkout-modal-title" class="font-headline text-headline-md text-light-on-surface">Cobro y deudas pendientes</h2>
            <p id="co-context-subtitle" class="text-body-sm text-light-on-surface-variant mt-0.5"></p>
          </div>
          <button type="button" id="close-checkout-btn" aria-label="Cerrar modal de cobro" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <form id="checkout-form" class="p-gutter-xl space-y-gutter-lg overflow-y-auto">
          <!-- Cliente pagador (buscador por nombre, apellidos o DNI/CIF; puede ser distinto al propietario) -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
            <div class="relative">
              <label for="co-payer-search-input" class="block text-label-sm text-light-outline mb-1">Cliente pagador (buscar por nombre, apellidos o DNI/CIF)</label>
              <div class="flex items-center gap-1.5 h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">search</span>
                <input id="co-payer-search-input" type="search" autocomplete="off" placeholder="Nombre, apellidos o DNI/CIF..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none" />
              </div>
              <div id="co-payer-results" hidden class="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-50 divide-y divide-light-outline-variant"></div>
              <p id="co-payer-selected-meta" class="text-label-sm font-mono text-light-outline mt-1 truncate"></p>
            </div>
            <div class="flex flex-col justify-center">
              <span class="text-label-sm text-light-outline">Propietario / Paciente de referencia</span>
              <p id="co-owner-ref" class="text-body-sm text-light-on-surface font-medium mt-0.5">—</p>
              <p id="co-payer-diff-note" hidden class="text-label-sm text-status-waiting-fg mt-0.5">Pagador diferente al propietario de la mascota</p>
            </div>
          </div>

          <!-- Resumen de deuda -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
              <p class="text-label-sm text-light-outline">Documento / Operación actual</p>
              <p id="co-current-amount" class="font-mono text-headline-md text-light-on-surface mt-0.5">0,00 €</p>
            </div>
            <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
              <p class="text-label-sm text-light-outline">Deudas previas del pagador</p>
              <p id="co-prior-debt" class="font-mono text-headline-md text-status-waiting-fg mt-0.5">0,00 €</p>
            </div>
            <div class="p-gutter-md rounded bg-light-secondary-container border border-light-outline-variant">
              <p class="text-label-sm text-light-on-secondary-container">Total acumulado pendiente</p>
              <p id="co-total-due" class="font-mono text-headline-md text-light-on-secondary-container mt-0.5">0,00 €</p>
            </div>
          </div>

          <!-- Forma de pago -->
          <div>
            <p class="text-label-lg text-light-on-surface mb-gutter-sm">Forma de pago</p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              <button type="button" data-method="Metálico" class="co-method-btn h-10 rounded border border-light-primary bg-light-secondary-container text-light-on-secondary-container text-label-lg flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">payments</span><span>Metálico</span>
              </button>
              <button type="button" data-method="Tarjeta" class="co-method-btn h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low text-label-lg flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">credit_card</span><span>Tarjeta</span>
              </button>
              <button type="button" data-method="Bizum" class="co-method-btn h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low text-label-lg flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">smartphone</span><span>Bizum</span>
              </button>
              <button type="button" data-method="Mixto" class="co-method-btn h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low text-label-lg flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">call_split</span><span>Mixto</span>
              </button>
            </div>
            <div id="co-mixed-box" hidden class="mt-gutter-sm grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
              <div>
                <label for="co-mix-cash" class="block text-label-sm text-light-outline mb-1">Metálico (€)</label>
                <input id="co-mix-cash" type="number" step="0.01" min="0" value="0.00" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-mono-md font-mono text-light-on-surface" />
              </div>
              <div>
                <label for="co-mix-card" class="block text-label-sm text-light-outline mb-1">Tarjeta / Bizum (€)</label>
                <input id="co-mix-card" type="number" step="0.01" min="0" value="0.00" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-mono-md font-mono text-light-on-surface" />
              </div>
            </div>
          </div>

          <!-- Importe y criterio -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-end">
            <div>
              <div class="flex items-center justify-between mb-1">
                <label for="co-paid-amount" class="text-label-lg text-light-on-surface">Importe entregado ahora (€)</label>
                <div class="flex items-center gap-1.5">
                  <button type="button" id="co-preset-current" class="px-2 py-0.5 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-low">Solo actual</button>
                  <button type="button" id="co-preset-all" class="px-2 py-0.5 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low">Saldar todo</button>
                </div>
              </div>
              <input id="co-paid-amount" type="number" step="0.01" min="0" value="0.00" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-headline-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
            </div>
            <div>
              <label for="co-strategy" class="block text-label-lg text-light-on-surface mb-1">Criterio de aplicación del pago</label>
              <select id="co-strategy" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                <option value="fifo">Más antiguas primero (FIFO)</option>
                <option value="current-first">Operación actual primero y resto a deudas</option>
                <option value="manual">Manual · elegir facturas e importes</option>
              </select>
            </div>
          </div>

          <!-- Aviso de otros borradores pendientes de hoy (Ventas / Peluquería) -->
          <div id="co-today-extras-box" hidden class="p-gutter-md rounded border border-light-primary/35 bg-light-secondary-container/25 space-y-gutter-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 text-label-lg text-light-on-surface">
                <span class="material-symbols-outlined text-[18px] text-light-primary">notifications_active</span>
                <span>Otros borradores pendientes de hoy para este cliente / mascota</span>
              </div>
              <button type="button" id="co-include-all-extras" class="px-2.5 py-1 rounded border border-light-primary text-label-sm text-light-primary hover:bg-light-secondary-container/40">Incluir todos</button>
            </div>
            <p class="text-label-sm text-light-on-surface-variant">Marca los que quieras incluir en este mismo pago (cada actividad mantendrá su propia factura).</p>
            <div id="co-today-extras-list" class="space-y-1.5"></div>
          </div>

          <!-- Desglose de imputación -->
          <div class="border border-light-outline-variant rounded overflow-hidden">
            <div class="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant grid grid-cols-[24px_110px_minmax(0,1fr)_84px_100px_92px] gap-gutter-sm items-center text-label-sm uppercase tracking-wide text-light-outline">
              <span></span><span>Factura</span><span>Concepto</span><span class="text-right">Pendiente</span><span class="text-right">Aplicar (€)</span><span class="text-right">Resultado</span>
            </div>
            <div id="co-debt-list" class="divide-y divide-light-outline-variant max-h-56 overflow-y-auto"></div>
          </div>

          <!-- Estado de Caja (aviso no bloqueante si es de jornada anterior o apertura rápida / cola pendiente si está cerrada) -->
          <div id="co-cash-status-box" hidden class="p-gutter-md rounded border border-status-waiting-fg/35 bg-status-waiting-bg/70 space-y-gutter-sm text-body-sm text-light-on-surface"></div>

          <!-- Balance resultante -->
          <div class="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
            <div class="flex items-center gap-gutter-lg text-body-sm">
              <span>Aplicado: <strong id="co-applied-summary" class="font-mono text-light-primary">0,00 €</strong></span>
              <span>Saldo pendiente tras cobro: <strong id="co-remaining-summary" class="font-mono text-light-on-surface">0,00 €</strong></span>
            </div>
            <span id="co-change-note" class="text-label-sm text-light-outline"></span>
          </div>

          <div class="flex items-center justify-end gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
            <button type="button" id="cancel-checkout-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center gap-gutter-xs">
              <span class="material-symbols-outlined text-[18px]">check_circle</span>
              <span>Confirmar cobro y emitir recibo</span>
            </button>
          </div>
        </form>
      </div>
    </div>`;
}

export function renderPreviewModalHtml() {
  return `    <!-- Modal reutilizable: Previsualización de documento / receta / informe -->
    <div id="preview-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="preview-modal-title" class="w-full max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden max-h-[90vh] flex flex-col">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-md shrink-0">
          <div class="flex items-center gap-gutter-md min-w-0">
            <img id="preview-modal-logo" hidden alt="Logotipo de la clínica" class="h-9 max-w-[110px] object-contain rounded shrink-0" />
            <div class="min-w-0">
              <h2 id="preview-modal-title" class="font-headline text-headline-md text-light-on-surface truncate">Vista previa</h2>
              <p id="preview-modal-subtitle" class="text-label-md text-light-outline truncate">Clínica veterinaria El Rocho</p>
            </div>
          </div>
          <button type="button" id="close-preview-modal-btn" aria-label="Cerrar vista previa" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
        <div id="preview-modal-body" class="p-gutter-xl overflow-y-auto space-y-gutter-md text-body-sm text-light-on-surface"></div>
        <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant flex items-center justify-end gap-gutter-sm shrink-0">
          <button type="button" id="print-preview-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-gutter-xs">
            <span class="material-symbols-outlined text-[18px]">print</span>
            <span>Imprimir / Guardar PDF</span>
          </button>
          <button type="button" id="done-preview-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Cerrar</button>
        </div>
      </div>
    </div>`;
}

export function renderPetModalHtml() {
  return `    <!-- Modal unificado: Nueva / Editar mascota (organizado por pestañas) -->
    <div id="pet-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="pet-modal-title" class="w-full max-w-2xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 id="pet-modal-title" class="font-headline text-headline-md text-light-on-surface truncate">Nueva mascota</h2>
          <button type="button" id="close-pet-modal-btn" aria-label="Cerrar ficha de mascota" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <!-- Pestañas de la ficha de mascota -->
        <div role="tablist" aria-label="Secciones de la ficha de la mascota" class="px-gutter-xl border-b border-light-outline-variant bg-light-surface-container-low/50 flex items-center gap-gutter-lg overflow-x-auto shrink-0">
          <button type="button" role="tab" id="pm-tab-btn-general" data-pm-tab="general" aria-selected="true" aria-controls="pm-panel-general" class="pm-tab-btn py-2.5 border-b-2 border-light-primary text-label-lg text-light-primary inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">pets</span>
            <span>Datos e identificación</span>
          </button>
          <button type="button" role="tab" id="pm-tab-btn-clinical" data-pm-tab="clinical" aria-selected="false" aria-controls="pm-panel-clinical" tabindex="-1" class="pm-tab-btn py-2.5 border-b-2 border-transparent text-label-lg text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">clinical_notes</span>
            <span>Clínica y manejo</span>
          </button>
          <button type="button" role="tab" id="pm-tab-btn-legal" data-pm-tab="legal" aria-selected="false" aria-controls="pm-panel-legal" tabindex="-1" class="pm-tab-btn py-2.5 border-b-2 border-transparent text-label-lg text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">verified_user</span>
            <span>Clasificación, seguro y baja</span>
          </button>
        </div>

        <form id="pet-form" novalidate aria-labelledby="pet-modal-title" class="flex-1 min-h-0 flex flex-col">
          <input type="hidden" id="pm-id" />

          <div class="p-gutter-xl overflow-y-auto flex-1 space-y-gutter-md">
            <!-- Pestaña 1: Datos e identificación -->
            <div id="pm-panel-general" role="tabpanel" aria-labelledby="pm-tab-btn-general" class="space-y-gutter-md">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label for="pm-name" class="block text-label-md text-light-on-surface mb-1">Nombre de la mascota <span aria-hidden="true" class="text-status-urgent-fg">*</span></label>
                  <input id="pm-name" name="name" type="text" required placeholder="Ej. Kira" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                </div>
                <div>
                  <label for="pm-dob" class="block text-label-md text-light-on-surface mb-1">Fecha nacimiento / Edad</label>
                  <input id="pm-dob" name="dob" type="text" placeholder="Ej. 14 mar 2021 (5 años)" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="pm-species" class="block text-label-md text-light-on-surface mb-1">Especie <span aria-hidden="true" class="text-status-urgent-fg">*</span></label>
                  <select id="pm-species" name="species" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></select>
                </div>
                <div>
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <label for="pm-breed" class="text-label-md text-light-on-surface">Raza</label>
                    <a href="../configuracion-razas/ConfiguracionRazas.html" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5">
                      <span>Configurar especies-razas</span>
                      <span class="material-symbols-outlined text-[13px]">open_in_new</span>
                    </a>
                  </div>
                  <select id="pm-breed" name="breed" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></select>
                </div>
                <div class="grid grid-cols-2 gap-gutter-sm">
                  <div>
                    <label for="pm-sex" class="block text-label-md text-light-on-surface mb-1">Sexo</label>
                    <select id="pm-sex" name="sex" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                      <option value="Hembra">Hembra</option>
                      <option value="Macho">Macho</option>
                    </select>
                  </div>
                  <div>
                    <label for="pm-neutered" class="block text-label-md text-light-on-surface mb-1">Esterilizado/a</label>
                    <select id="pm-neutered" name="neutered" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                      <option value="true">Sí</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label for="pm-coat-color" class="block text-label-md text-light-on-surface mb-1">Color de la capa</label>
                  <input id="pm-coat-color" name="coatColor" type="text" placeholder="Ej. Negro y blanco, atigrado, canela..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                </div>
                <div>
                  <label for="pm-chip" class="block text-label-md text-light-on-surface mb-1">Microchip / Anilla</label>
                  <input id="pm-chip" name="chip" type="text" autocorrect="off" spellcheck="false" placeholder="941000024819204" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-mono-md font-mono text-light-on-surface" />
                </div>
                <div>
                  <label for="pm-passport" class="block text-label-md text-light-on-surface mb-1">Número de pasaporte</label>
                  <input id="pm-passport" name="passport" type="text" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="Ej. ES2800419283" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-mono-md font-mono text-light-on-surface uppercase" />
                </div>
                <div class="sm:col-span-2 relative">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <label for="pm-client-search" class="text-label-md text-light-on-surface">Propietario / Entidad <span aria-hidden="true" class="text-status-urgent-fg">*</span></label>
                    <div class="flex items-center gap-2">
                      <button type="button" id="pm-change-owner-btn" hidden class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-[15px]">swap_horiz</span>
                        <span>Cambiar propietario</span>
                      </button>
                      <button type="button" id="pm-undo-owner-btn" hidden class="text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline">Deshacer cambio</button>
                    </div>
                  </div>
                  <input type="hidden" id="pm-client-id" />
                  <div id="pm-owner-readonly" hidden class="h-9 px-gutter-md rounded bg-light-surface-container border border-light-outline-variant text-body-sm text-light-on-surface flex items-center justify-between gap-2">
                    <span class="inline-flex items-center gap-1.5 min-w-0">
                      <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">group</span>
                      <span id="pm-owner-readonly-name" class="truncate font-medium"></span>
                    </span>
                    <span id="pm-owner-readonly-meta" class="text-label-sm font-mono text-light-outline shrink-0"></span>
                  </div>
                  <div id="pm-owner-picker" class="relative">
                    <span class="material-symbols-outlined text-[16px] text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
                    <input id="pm-client-search" type="search" autocomplete="off" placeholder="Buscar propietario por nombre, apellidos o DNI/CIF..." class="w-full h-9 pl-8 pr-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                    <div id="pm-client-results" hidden class="absolute left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded shadow-sm z-30 divide-y divide-light-outline-variant"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pestaña 2: Clínica y manejo -->
            <div id="pm-panel-clinical" role="tabpanel" aria-labelledby="pm-tab-btn-clinical" hidden class="space-y-gutter-md">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label for="pm-habitat" class="block text-label-md text-light-on-surface mb-1">Hábitat / Actividad</label>
                  <select id="pm-habitat" name="habitat" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary">
                    <option value="">Sin especificar</option>
                    <option value="Interior / Piso · Actividad baja">Interior / Piso · Actividad baja</option>
                    <option value="Interior / Piso · Actividad moderada">Interior / Piso · Actividad moderada</option>
                    <option value="Interior con paseos frecuentes · Actividad alta">Interior con paseos frecuentes · Actividad alta</option>
                    <option value="Vivienda con jardín / Exterior controlado">Vivienda con jardín / Exterior controlado</option>
                    <option value="Exterior / Rural · Actividad alta">Exterior / Rural · Actividad alta</option>
                    <option value="Interior estricto (Indoor · sin salida)">Interior estricto (Indoor · sin salida)</option>
                    <option value="Interior / Exterior (acceso libre)">Interior / Exterior (acceso libre)</option>
                    <option value="Colectividad / Refugio / Residencia">Colectividad / Refugio / Residencia</option>
                  </select>
                </div>
                <div>
                  <label for="pm-temperament" class="block text-label-md text-light-on-surface mb-1">Carácter en consulta</label>
                  <select id="pm-temperament" name="temperament" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary">
                    <option value="-">-</option>
                    <option value="Tranquilo">Tranquilo</option>
                    <option value="Nervioso">Nervioso</option>
                    <option value="Miedoso">Miedoso</option>
                    <option value="Reactivo">Reactivo</option>
                  </select>
                </div>
                <div class="sm:col-span-2">
                  <label for="pm-diet" class="block text-label-md text-light-on-surface mb-1">Dieta actual</label>
                  <input id="pm-diet" name="diet" type="text" placeholder="Ej. Pienso hipoalergénico hidrolizado 2 tomas/día, dieta renal..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                </div>
                <div class="sm:col-span-2">
                  <label for="pm-alerts" class="block text-label-md text-light-on-surface mb-1">Patologías crónicas, medicación, alertas clínicas y alergias</label>
                  <textarea id="pm-alerts" name="alerts" rows="3" placeholder="Ej. Enfermedad renal crónica, medicación habitual, precaución AINEs, alergias alimentarias..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                </div>
                <div class="sm:col-span-2">
                  <label for="pm-notes" class="block text-label-md text-light-on-surface mb-1">Notas</label>
                  <textarea id="pm-notes" name="notes" rows="2" placeholder="Observaciones generales, manejo, adopción o transferencia..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                </div>
              </div>
            </div>

            <!-- Pestaña 3: Clasificación normativa y seguro -->
            <div id="pm-panel-legal" role="tabpanel" aria-labelledby="pm-tab-btn-legal" hidden class="space-y-gutter-lg">
              <fieldset id="pm-canine-legal-fieldset" class="space-y-gutter-sm">
                <div class="flex items-center justify-between gap-2">
                  <legend class="text-label-sm uppercase tracking-wide text-light-outline">Clasificación normativa (especie canina)</legend>
                  <span id="pm-canine-only-note" hidden class="text-label-sm text-light-outline">Solo aplicable a perros</span>
                </div>
                <div id="pm-ppp-annex-hint" hidden class="p-gutter-sm rounded bg-status-waiting-bg/70 border border-status-waiting-fg/20 text-label-md text-status-waiting-fg flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px] shrink-0">info</span>
                  <span>La raza seleccionada figura en el Anexo I del RD 287/2002 (PPP).</span>
                </div>
                <label for="pm-ppp" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low cursor-pointer">
                  <input id="pm-ppp" name="isPpp" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="space-y-0.5">
                    <span class="block text-body-sm font-medium text-light-on-surface">Perro potencialmente peligroso (PPP · RD 287/2002)</span>
                    <span class="block text-label-sm text-light-outline">Animal de la especie canina incluido en el Anexo I o que reúne las características tipológicas del Anexo II del RD 287/2002.</span>
                  </span>
                </label>
                <label for="pm-working-dog" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low cursor-pointer">
                  <input id="pm-working-dog" name="isWorkingDog" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="space-y-0.5">
                    <span class="block text-body-sm font-medium text-light-on-surface">Perro de actividad profesional, específica o asistencia (Ley 7/2023)</span>
                    <span class="block text-label-sm text-light-outline">Art. 3.3.e) y D.A. 1ª: rescate, fuerzas de seguridad, intervención asistida, pastor/guarda de ganado, caza, deportivo o perro de asistencia.</span>
                  </span>
                </label>
              </fieldset>

              <fieldset class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
                <div class="flex items-center justify-between gap-2">
                  <legend class="text-label-sm uppercase tracking-wide text-light-outline">Seguro de la mascota</legend>
                  <button type="button" id="pm-copy-owner-ins-btn" hidden class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[14px]">content_copy</span>
                    <span>Copiar seguro del propietario</span>
                  </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <label for="pm-insurer" class="block text-label-md text-light-on-surface mb-1">Aseguradora</label>
                    <input id="pm-insurer" name="insurer" type="text" placeholder="Ej. Mapfre Mascotas, Barkibu, Adeslas..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                  </div>
                  <div>
                    <label for="pm-policy-number" class="block text-label-md text-light-on-surface mb-1">Número de póliza</label>
                    <input id="pm-policy-number" name="policyNumber" type="text" autocorrect="off" spellcheck="false" placeholder="Ej. MPF-2026-88412" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                  </div>
                </div>
              </fieldset>

              <fieldset class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
                <legend class="text-label-sm uppercase tracking-wide text-light-outline">Baja de la mascota</legend>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <label for="pm-exit-reason" class="block text-label-md text-light-on-surface mb-1">Motivo de baja</label>
                    <select id="pm-exit-reason" name="exitReason" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                      <option value="">—</option>
                      <option value="Fallecido">Fallecido</option>
                      <option value="Perdido">Perdido</option>
                    </select>
                  </div>
                  <div>
                    <label for="pm-exit-date" class="block text-label-md text-light-on-surface mb-1">Fecha de baja <span id="pm-exit-date-req" hidden aria-hidden="true" class="text-status-urgent-fg">*</span></label>
                    <input id="pm-exit-date" name="exitDate" type="date" disabled class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface disabled:opacity-50 disabled:cursor-not-allowed" />
                  </div>
                </div>
                <p id="pm-exit-note" hidden class="text-[11px] leading-[15px] font-normal text-light-outline"></p>
              </fieldset>
            </div>
          </div>

          <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex flex-wrap items-center justify-between gap-gutter-sm shrink-0">
            <div id="pm-transfer-warning" hidden class="flex items-start gap-1.5 text-label-md text-status-cancelled-fg min-w-0 flex-1">
              <span class="material-symbols-outlined text-[18px] shrink-0 mt-0.5">warning</span>
              <span id="pm-transfer-warning-text" class="leading-snug"></span>
            </div>
            <span id="pm-form-feedback" class="text-label-sm text-status-urgent-fg truncate"></span>
            <div class="flex items-center gap-gutter-sm ml-auto shrink-0">
              <button type="button" id="cancel-pet-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Cancelar</button>
              <button type="submit" id="save-pet-modal-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar mascota</button>
            </div>
          </div>
        </form>
      </div>
    </div>`;
}

export function renderCoreRuntimeJs() {
  const seedJson = JSON.stringify(CANONICAL_SEED);
  return `
      const STORAGE_KEY = 'vetelrocho_state_v2';
      const SEED_DATA = ${seedJson};

      function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

      const SEED_REF_ISO = '2026-12-17';
      const ES_MONTHS_SHORT = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];

      function getTodayIso() {
        const d = new Date();
        return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
      }

      function addDaysToIso(iso, days) {
        const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(iso || ''));
        const base = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + Number(days || 0)) : new Date();
        return [base.getFullYear(), String(base.getMonth() + 1).padStart(2, '0'), String(base.getDate()).padStart(2, '0')].join('-');
      }

      function formatIsoToEsShort(iso) {
        const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(iso || ''));
        if (!m) return String(iso || '');
        return String(Number(m[3])).padStart(2, '0') + ' ' + ES_MONTHS_SHORT[Number(m[2]) - 1] + ' ' + m[1];
      }

      function getTodayEsShort() {
        return formatIsoToEsShort(getTodayIso());
      }

      function getNowTimeHHMM() {
        const d = new Date();
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      }

      function shiftDemoDateStr(val, deltaDays) {
        if (!val || !deltaDays || typeof val !== 'string') return val;
        const s = val.trim();
        let m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(s);
        if (m) {
          if (s >= '2026-10-01' && s <= '2027-02-28') return addDaysToIso(s, deltaDays);
          return val;
        }
        m = /^(\\d{4}-\\d{2}-\\d{2})(T\\d{2}:\\d{2}(?::\\d{2})?.*)$/.exec(s);
        if (m) {
          if (m[1] >= '2026-10-01' && m[1] <= '2027-02-28') return addDaysToIso(m[1], deltaDays) + m[2];
          return val;
        }
        m = /^(\\d{1,2})\\s+([a-záéíóú]{3,})\\s+(\\d{4})(.*)$/i.exec(s);
        if (m) {
          const mo = ES_MONTHS_SHORT.indexOf(m[2].toLowerCase().slice(0, 3));
          if (mo >= 0) {
            const iso = m[3] + '-' + String(mo + 1).padStart(2, '0') + '-' + String(Number(m[1])).padStart(2, '0');
            if (iso >= '2026-10-01' && iso <= '2027-02-28') {
              return formatIsoToEsShort(addDaysToIso(iso, deltaDays)) + m[4];
            }
          }
        }
        return val;
      }

      function rebaseSeedDates(st) {
        if (!st || st._emptyDatabase) return false;
        const todayIso = getTodayIso();
        const [ry, rm, rd] = SEED_REF_ISO.split('-').map(Number);
        const [ty, tm, td] = todayIso.split('-').map(Number);
        const deltaDays = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(ry, rm - 1, rd)) / 86400000);
        if (!deltaDays) { st._seedRebasedTo = todayIso; return false; }
        const shift = v => shiftDemoDateStr(v, deltaDays);
        (st.appointments || []).forEach(a => { if (a) a.date = shift(a.date); });
        (st.tasks || []).forEach(t => { if (t) t.dueDate = shift(t.dueDate); });
        (st.followups || []).forEach(f => {
          if (!f) return;
          f.start = shift(f.start);
          if (f.due) f.due = shift(f.due);
          (f.events || []).forEach(ev => { if (ev && ev.at) ev.at = shift(ev.at); });
        });
        (st.visits || []).forEach(v => {
          if (!v || v.exampleSet) return;
          v.date = shift(v.date);
          (v.tests || []).forEach(t => { if (t && t.date) t.date = shift(t.date); });
        });
        (st.prescriptions || []).forEach(rx => {
          if (!rx) return;
          rx.dateIso = shift(rx.dateIso);
          rx.date = shift(rx.date);
        });
        (st.sales || []).forEach(s => { if (s) s.date = shift(s.date); });
        (st.groomings || []).forEach(g => { if (g) g.date = shift(g.date); });
        (st.invoices || []).forEach(inv => {
          if (!inv || inv.exampleSet) return;
          inv.date = shift(inv.date);
          if (inv.operationDate) inv.operationDate = shift(inv.operationDate);
        });
        (st.quotes || []).forEach(q => {
          if (!q) return;
          q.date = shift(q.date);
          if (q.validUntil) q.validUntil = shift(q.validUntil);
        });
        (st.hospitalStays || []).forEach(h => {
          if (!h) return;
          h.admittedAt = shift(h.admittedAt);
          h.expectedDischarge = shift(h.expectedDischarge);
          h.dischargedAt = shift(h.dischargedAt);
        });
        if (st.cashSession) {
          st.cashSession.date = shift(st.cashSession.date);
          if (st.cashSession.dateIso) st.cashSession.dateIso = shift(st.cashSession.dateIso);
          (st.cashSession.movements || []).forEach(m => { if (m && m.dateIso) m.dateIso = shift(m.dateIso); });
        }
        (st.pendingCashMovements || []).forEach(m => { if (m && m.dateIso) m.dateIso = shift(m.dateIso); });
        (st.cashClosings || []).forEach(c => {
          if (!c) return;
          c.date = shift(c.date);
          if (c.dateIso) c.dateIso = shift(c.dateIso);
          if (c.periodEndDateIso) c.periodEndDateIso = shift(c.periodEndDateIso);
          if (c.closedAtDateIso) c.closedAtDateIso = shift(c.closedAtDateIso);
        });
        (st.batchHistory || []).forEach(b => {
          if (!b) return;
          b.dateIso = shift(b.dateIso);
          b.dateLabel = shift(b.dateLabel);
        });
        (st.clients || []).forEach(c => {
          if (!c) return;
          if (c.lastVisit) c.lastVisit = shift(c.lastVisit);
          if (c.nextVisit) c.nextVisit = shift(c.nextVisit);
        });
        (st.pets || []).forEach(p => {
          if (!p) return;
          if (p.lastVisit) p.lastVisit = shift(p.lastVisit);
        });
        (st.notificationLog || []).forEach(n => {
          if (!n) return;
          if (n.dateIso) n.dateIso = shift(n.dateIso);
        });
        (st.restEvents || []).forEach(r => {
          if (!r) return;
          if (r.kind === 'holiday') {
            if (r.id === 'rest-hol-2026-12-25') {
              r.startDate = String(ty) + '-12-25';
              r.endDate = String(ty) + '-12-25';
            }
            return;
          }
          r.startDate = shift(r.startDate);
          r.endDate = shift(r.endDate);
        });
        st._seedRebasedTo = todayIso;
        return true;
      }

      function ensureShelterPets(st) {
        if (st && st._emptyDatabase) return false;
        const existingShelter = (st.pets || []).filter(p => p.clientId === 'cli-shelter');
        if (existingShelter.length >= 105) return false;
        const dogNames = ['Toby','Roco','Bowie','Sombra','Trufa','Pipo','Nero','Gala','Maya','Zeus','Lola','Bruno','Tango','Odin','Sasha','Pancho','Mora','Fito','Leo','Duna','Baloo','Pecas','Bimba','Thor','Lucas','Nala','Koko','Bolo','Tula','Samba','Jara','Miel','Ringo','Chispa','Bongo','Kira','Draco','Cora','Toby','Barto','Lía','Mambo','Trasto','Sira','Yako','Nena','Chico','Bala','Pipa','Zarpas'];
        const catNames = ['Nube','Menta','Pixel','Chloé','Misu','Simba','Oreo','Mochi','Bola','Cleo','Felix','Gina','Tigre','Sami','Lulú','Puma','Nieve','Kika','Toto','Mimi','Miau','Zoe','Boni','Pipo','Rosi','Tita','Nori','Cuca','Loki','Pipa'];
        const dogBreeds = ['Podenco','Mestizo','Galgo Español','Mastín Español','Bretón (Épagneul Bretón)','Pastor Alemán','Bodeguero Andaluz','Labrador Retriever','Beagle','Perro de Agua Español'];
        const catBreeds = ['Común Europeo','Siamés','Mestizo','British Shorthair','Azul Ruso','Persa'];
        const coats = ['Canela y blanco','Negro y fuego','Atigrado marrón','Blanco y negro','Gris humo','Tricolor','Marrón claro'];
        const temps = ['Tranquilo','Tranquilo','Nervioso','Miedoso','Tranquilo','Reactivo'];
        const existingIds = new Set(st.pets.map(p => p.id));
        const needed = 105 - existingShelter.length;
        for (let i = 1; i <= needed; i++) {
          const seq = existingShelter.length + i;
          const id = 'pet-sh-' + String(seq).padStart(3, '0');
          if (existingIds.has(id)) continue;
          const isDog = seq % 3 !== 0; // ~67% perros, ~33% gatos
          const baseName = isDog ? dogNames[(seq - 1) % dogNames.length] : catNames[(seq - 1) % catNames.length];
          const suffix = seq > 30 ? ' #' + String(seq).padStart(3, '0') : '';
          const breed = isDog ? dogBreeds[seq % dogBreeds.length] : catBreeds[seq % catBreeds.length];
          const weight = isDog ? Number((8 + (seq * 3.7) % 28).toFixed(1)) : Number((2.2 + (seq * 1.1) % 3.8).toFixed(1));
          const ageY = (seq % 10) + 1;
          const chip = '941000028101' + String(seq).padStart(3, '0');
          const status = seq % 9 === 0 ? 'En tratamiento' : 'Activo';
          st.pets.push({
            id,
            name: baseName + suffix,
            species: isDog ? 'Perro' : 'Gato',
            breed,
            sex: seq % 2 === 0 ? 'Hembra' : 'Macho',
            neutered: seq % 5 !== 0,
            dob: '01 ene ' + (2026 - ageY),
            age: ageY + (ageY === 1 ? ' año' : ' años'),
            weight,
            chip,
            passport: seq % 4 === 0 ? 'ES2800712' + String(seq).padStart(3, '0') : '',
            coatColor: coats[seq % coats.length],
            habitat: 'Colectividad / Refugio / Residencia',
            temperament: temps[seq % temps.length],
            diet: isDog ? 'Pienso mantenimiento adulto protectora' : 'Pienso mantenimiento felino protectora',
            isPpp: false,
            isWorkingDog: false,
            insurer: '',
            policyNumber: '',
            clientId: 'cli-shelter',
            lastVisit: (seq % 15 + 1) + ' dic 2026',
            status,
            vaccineStatus: 'Al día (Protocolo protectora)',
            alerts: status === 'En tratamiento' ? 'En seguimiento veterinario (lote protectora).' : '',
            behaviorNote: '',
          });
        }
        return true;
      }

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.clients && parsed.pets && parsed.invoices) {
              let dirty = false;
              if (parsed.clinic) {
                const normalizePrefixes = obj => {
                  ['invoicePrefix', 'rectifyingPrefix', 'recapPrefix', 'quotePrefix'].forEach(key => {
                    if (typeof obj[key] !== 'string') return;
                    const value = obj[key].toUpperCase().replace(/[^A-Z0-9]/g, '');
                    if (value !== obj[key]) { obj[key] = value; dirty = true; }
                  });
                };
                normalizePrefixes(parsed.clinic);
                (parsed.clinic.economicActivities || []).forEach(normalizePrefixes);
              }
              const v413 = (parsed.visits || []).find(v => v.id === 'V-2026-0413');
              if (v413 && !v413.appointmentId) { v413.appointmentId = 'C-2026-1142'; dirty = true; }
              if (ensureShelterPets(parsed)) dirty = true;
              if (!Array.isArray(parsed.batchDrafts)) { parsed.batchDrafts = []; dirty = true; }
              if (!Array.isArray(parsed.batchTemplates) || !parsed.batchTemplates.length) { parsed.batchTemplates = clone(SEED_DATA.batchTemplates); dirty = true; }
              if (!Array.isArray(parsed.batchHistory)) { parsed.batchHistory = clone(SEED_DATA.batchHistory); dirty = true; }
              if (!Number.isSafeInteger(parsed.nextBatchSeq)) { parsed.nextBatchSeq = SEED_DATA.nextBatchSeq; dirty = true; }
              if (!parsed._batchV2MedsSeeded && Array.isArray(parsed.medications)) {
                ['med16', 'med17'].forEach(mid => {
                  if (!parsed.medications.some(m => m.id === mid)) {
                    const baseMed = SEED_DATA.medications.find(m => m.id === mid);
                    if (baseMed) parsed.medications.push(clone(baseMed));
                  }
                });
                parsed._batchV2MedsSeeded = true;
                dirty = true;
              }
              if (!Array.isArray(parsed.quotes)) { parsed.quotes = clone(SEED_DATA.quotes); parsed.nextQuoteSeq = SEED_DATA.nextQuoteSeq; dirty = true; }
              if (!Array.isArray(parsed.tasks)) { parsed.tasks = []; dirty = true; }
              if (!parsed._tasksSeeded) {
                SEED_DATA.tasks.forEach(t => { if (!parsed.tasks.some(x => x.id === t.id)) parsed.tasks.push(clone(t)); });
                parsed._tasksSeeded = true;
                dirty = true;
              }
              if (!parsed._followupsV1Seeded) {
                if (!Array.isArray(parsed.followups)) parsed.followups = [];
                if (!Array.isArray(parsed.appointments)) parsed.appointments = [];
                if (!Array.isArray(parsed.visits)) parsed.visits = [];
                if (!Array.isArray(parsed.tasks)) parsed.tasks = [];
                const demoPetIds = new Set((parsed.pets || []).map(p => p && p.id));
                const hasDemoAppointments = parsed.appointments.some(a => a && a.id === 'C-2026-1140');
                SEED_DATA.followups.forEach(sf => {
                  if (demoPetIds.has(sf.petId) && !parsed.followups.some(x => x && x.id === sf.id)) parsed.followups.push(clone(sf));
                });
                SEED_DATA.appointments.forEach(sa => {
                  if (!sa.followupId) return;
                  const target = parsed.appointments.find(a => a && a.id === sa.id);
                  if (!target) {
                    // Solo se añade la cita demo de Inasistencia si el resto de datos demo siguen presentes.
                    if (sa.id === 'C-2026-1139' && hasDemoAppointments && demoPetIds.has(sa.petId)) parsed.appointments.unshift(clone(sa));
                    return;
                  }
                  if (target.petId === sa.petId && target.followupId === undefined) target.followupId = sa.followupId;
                });
                SEED_DATA.visits.forEach(sv => {
                  if (!sv.followupId) return;
                  const target = parsed.visits.find(v => v && v.id === sv.id);
                  if (target && target.petId === sv.petId && target.followupId === undefined) target.followupId = sv.followupId;
                });
                SEED_DATA.tasks.forEach(st => {
                  if (!st.followupId) return;
                  const target = parsed.tasks.find(t => t && t.id === st.id);
                  if (target) {
                    if (target.followupId === undefined) target.followupId = st.followupId;
                    return;
                  }
                  const hasDemoTasks = parsed.tasks.some(t => t && /^T-2026-00[1-7]$/.test(t.id));
                  if (hasDemoTasks) parsed.tasks.push(clone(st));
                });
                parsed._followupsV1Seeded = true;
                dirty = true;
              }
              if (!parsed._staffProfileV1Migrated) {
                if (!Array.isArray(parsed.staff)) parsed.staff = clone(SEED_DATA.staff);
                const seedStaffMap = new Map(SEED_DATA.staff.map(s => [s.id, s]));
                SEED_DATA.staff.forEach(st => { if (!parsed.staff.some(x => x.id === st.id)) { parsed.staff.push(clone(st)); } });
                parsed.staff.forEach(st => {
                  const base = seedStaffMap.get(st.id);
                  if (st.category === undefined) {
                    st.category = base ? base.category : (/recep|admin/i.test(st.role || '') ? 'Recepción / Administración' : (/aux|atv/i.test((st.role || '') + ' ' + (st.name || '')) ? 'ATV / Auxiliar' : 'Veterinario'));
                  }
                  if (st.collegiateNumber === undefined) st.collegiateNumber = base ? (base.collegiateNumber || '') : '';
                  if (st.dni === undefined) st.dni = base ? (base.dni || '') : '';
                  if (st.phone === undefined) st.phone = base ? (base.phone || '') : '';
                  if (st.email === undefined) st.email = base ? (base.email || '') : '';
                  if (st.hireDate === undefined) st.hireDate = base ? (base.hireDate || '') : '';
                  if (st.contractType === undefined) st.contractType = base ? (base.contractType || 'Jornada completa') : 'Jornada completa';
                  if (st.agendaEnabled === undefined) st.agendaEnabled = base ? !!base.agendaEnabled : (st.category !== 'Recepción / Administración');
                  if (st.active === undefined) st.active = true;
                  if (st.notes === undefined) st.notes = base ? (base.notes || '') : '';
                });
                if (parsed.clinic && parsed.clinic.activeUser && !parsed.clinic.activeUser.staffId) {
                  const found = parsed.staff.find(s => s.name === parsed.clinic.activeUser.name) || parsed.staff[0];
                  if (found) parsed.clinic.activeUser.staffId = found.id;
                }
                parsed._staffProfileV1Migrated = true;
                dirty = true;
              }
              if (!parsed._medClassMigrated) {
                (parsed.medications || []).forEach(m => {
                  if (m.type === 'General') { m.type = 'Ordinario'; dirty = true; }
                  else if (m.type === 'De riesgo') {
                    m.type = /pentobarbital|metadona|fentanilo|buprenorfina|morfina/i.test(m.name) ? 'Estupefaciente' : 'Otros controles especiales';
                    dirty = true;
                  }
                });
                SEED_DATA.medications.forEach(sm => {
                  if (!(parsed.medications || []).some(x => x.id === sm.id)) {
                    parsed.medications.push(clone(sm));
                    dirty = true;
                  }
                });
                parsed.cimavetCatalog = clone(SEED_DATA.cimavetCatalog);
                parsed._medClassMigrated = true;
                dirty = true;
              }
              if (!Array.isArray(parsed.prescriptions)) {
                parsed.prescriptions = clone(SEED_DATA.prescriptions);
                parsed.nextPrescriptionSeq = SEED_DATA.nextPrescriptionSeq;
                dirty = true;
              }
              (parsed.sales || []).forEach(s => { if (s.status === 'Enviada a facturación') { s.status = 'Borrador'; dirty = true; } });
              if (!parsed._clientProfileV2Migrated) {
                const oldSeedDniMap = {
                  '51903421M': '51903421B',
                  'G84920134': 'G84920131',
                  '08451290S': '08451290D',
                  '39104822N': '39104822S',
                  '47291834L': '47291834Q',
                  '50291847P': '50291847R',
                  '44810293R': '44810293Z',
                  '11928374D': '11928374E',
                  '72819304H': '72819304Q',
                  '49102837W': '49102837E',
                };
                const seedClientMap = new Map(SEED_DATA.clients.map(sc => [sc.id, sc]));
                (parsed.clients || []).forEach(c => {
                  if (c.type === 'Protectora') c.type = 'Refugio / Protectora';
                  if (c.dni && oldSeedDniMap[c.dni]) c.dni = oldSeedDniMap[c.dni];
                  const sc = seedClientMap.get(c.id);
                  if (sc && typeof c.address === 'string' && c.address.includes(' · ') && !c.postalCode && !c.city) {
                    c.address = sc.address;
                  }
                  if (c.foreignId === undefined) c.foreignId = sc ? !!sc.foreignId : false;
                  if (c.dob === undefined) c.dob = sc ? (sc.dob || '') : '';
                  if (c.sex === undefined) c.sex = sc ? (sc.sex || 'Sin especificar') : 'Sin especificar';
                  if (c.phone2 === undefined) c.phone2 = sc ? (sc.phone2 || '') : '';
                  if (c.postalCode === undefined) c.postalCode = sc ? (sc.postalCode || '') : '';
                  if (c.city === undefined) c.city = sc ? (sc.city || '') : '';
                  if (c.province === undefined) c.province = sc ? (sc.province || '') : '';
                  if (c.country === undefined) c.country = sc ? (sc.country || 'España') : 'España';
                  if (c.insurer === undefined) c.insurer = sc ? (sc.insurer || '') : '';
                  if (c.policyNumber === undefined) c.policyNumber = sc ? (sc.policyNumber || '') : '';
                  if (c.referralSource === undefined) c.referralSource = sc ? (sc.referralSource || '') : '';
                  if (c.rgpdInformed === undefined) c.rgpdInformed = sc ? !!sc.rgpdInformed : false;
                  if (c.acceptsReminders === undefined) c.acceptsReminders = sc ? !!sc.acceptsReminders : true;
                });
                parsed._clientProfileV2Migrated = true;
                dirty = true;
              }
              if (!Array.isArray(parsed.speciesCatalog) || !parsed.speciesCatalog.length) {
                parsed.speciesCatalog = clone(SEED_DATA.speciesCatalog);
                dirty = true;
              }
              if (!parsed._petProfileV2Migrated) {
                const seedPetMap = new Map(SEED_DATA.pets.map(sp => [sp.id, sp]));
                (parsed.pets || []).forEach(p => {
                  const sp = seedPetMap.get(p.id);
                  if (p.id === 'pet13' && p.species === 'Exótico') { p.species = 'Conejo'; p.breed = 'Belier (Lop)'; }
                  if (p.habitat === undefined) p.habitat = sp ? (sp.habitat || '') : (p.clientId === 'cli-shelter' ? 'Colectividad / Refugio / Residencia' : '');
                  if (p.coatColor === undefined) p.coatColor = sp ? (sp.coatColor || '') : '';
                  if (p.temperament === undefined) p.temperament = sp ? (sp.temperament || '-') : '-';
                  if (p.passport === undefined) p.passport = sp ? (sp.passport || '') : '';
                  if (p.diet === undefined) p.diet = sp ? (sp.diet || '') : '';
                  if (p.isPpp === undefined) p.isPpp = sp ? !!sp.isPpp : false;
                  if (p.isWorkingDog === undefined) p.isWorkingDog = sp ? !!sp.isWorkingDog : false;
                  if (p.insurer === undefined) p.insurer = sp ? (sp.insurer || '') : '';
                  if (p.policyNumber === undefined) p.policyNumber = sp ? (sp.policyNumber || '') : '';
                });
                parsed._petProfileV2Migrated = true;
                dirty = true;
              }
              if (!parsed._clientFiscalFlagsV1Migrated) {
                (parsed.clients || []).forEach(c => {
                  const isEntity = c.type && c.type !== 'Particular';
                  if (c.applyIrpf === undefined) c.applyIrpf = !!isEntity;
                  if (c.monthlyRecapBilling === undefined) c.monthlyRecapBilling = !!isEntity;
                });
                parsed._clientFiscalFlagsV1Migrated = true;
                dirty = true;
              }
              if (!Array.isArray(parsed.hospitalCages) || !parsed.hospitalCages.length) {
                parsed.hospitalCages = clone(SEED_DATA.hospitalCages);
                dirty = true;
              }
              if (!Array.isArray(parsed.hospitalStays)) {
                parsed.hospitalStays = clone(SEED_DATA.hospitalStays);
                parsed.nextHospitalSeq = SEED_DATA.nextHospitalSeq;
                dirty = true;
              }
              if (!parsed._hospitalMixedCagesMigrated) {
                const legacyMap = {
                  'cage-p1': { id: 'cage-j1', code: 'J-01', name: 'Jaula Mixta 1', area: 'Mixta (Perros / Gatos)' },
                  'cage-p2': { id: 'cage-j2', code: 'J-02', name: 'Jaula Mixta 2', area: 'Mixta (Perros / Gatos)' },
                  'cage-p3': { id: 'cage-j3', code: 'J-03', name: 'Jaula Mixta 3', area: 'Mixta (Perros / Gatos)' },
                  'cage-p4': { id: 'cage-j6', code: 'J-06', name: 'Box Suelo 6', area: 'Mixta (Perros / Gatos)' },
                  'cage-g1': { id: 'cage-j4', code: 'J-04', name: 'Jaula Mixta 4', area: 'Mixta (Perros / Gatos)' },
                  'cage-g2': { id: 'cage-j5', code: 'J-05', name: 'Jaula Mixta 5', area: 'Mixta (Perros / Gatos)' },
                };
                if ((parsed.hospitalCages || []).some(c => legacyMap[c.id])) {
                  const idRemap = {};
                  parsed.hospitalCages = parsed.hospitalCages
                    .filter(c => c.id !== 'cage-g3')
                    .map(c => {
                      const m = legacyMap[c.id];
                      if (!m) return c;
                      idRemap[c.id] = m.id;
                      return { ...c, ...m };
                    });
                  (parsed.hospitalStays || []).forEach(s => {
                    if (idRemap[s.cageId]) s.cageId = idRemap[s.cageId];
                  });
                }
                parsed._hospitalMixedCagesMigrated = true;
                dirty = true;
              }
              if (!parsed._petExitFieldsMigrated) {
                (parsed.pets || []).forEach(p => {
                  if (p.exitReason === undefined) {
                    p.exitReason = (p.id === 'pet14' || p.status === 'Baja') ? 'Fallecido' : '';
                  }
                  if (p.exitDate === undefined) {
                    p.exitDate = (p.id === 'pet14' || p.status === 'Baja') ? '2026-10-03' : '';
                  }
                });
                parsed._petExitFieldsMigrated = true;
                dirty = true;
              }
              if (!parsed.cashSession || !Array.isArray(parsed.cashSession.movements)) {
                parsed.cashSession = clone(SEED_DATA.cashSession);
                dirty = true;
              }
              if (!Array.isArray(parsed.pendingCashMovements)) {
                parsed.pendingCashMovements = [];
                dirty = true;
              }
              if (!Array.isArray(parsed.cashClosings)) {
                parsed.cashClosings = clone(SEED_DATA.cashClosings);
                dirty = true;
              }
              if (!parsed._cashOtherCheckV1Migrated) {
                (parsed.cashClosings || []).forEach(c => {
                  if (c.otherChecked === undefined) {
                    c.otherChecked = c.id === 'CIERRE-2026-1215' ? false : true;
                  }
                });
                parsed._cashOtherCheckV1Migrated = true;
                dirty = true;
              }
              if (normalizeCashStateInPlace(parsed)) {
                dirty = true;
              }
              if (!Array.isArray(parsed.serviceTypes) || !parsed.serviceTypes.length) {
                parsed.serviceTypes = clone(SEED_DATA.serviceTypes);
                dirty = true;
              } else {
                parsed.serviceTypes.forEach(t => {
                  if (!t.activityId) {
                    t.activityId = /peluquer/i.test(String(t.name || '')) ? 'grooming' : 'vet';
                    dirty = true;
                  }
                });
              }
              if (!Array.isArray(parsed.services)) {
                parsed.services = clone(SEED_DATA.services);
                dirty = true;
              }
              if (!parsed._groomingServicesV1Migrated) {
                const existingIds = new Set((parsed.services || []).map(s => s.id));
                const existingCodes = new Set((parsed.services || []).map(s => String(s.code || '').toUpperCase()));
                SEED_DATA.services.filter(s => s.type === 'Peluquería y bienestar').forEach(s => {
                  if (!existingIds.has(s.id) && !existingCodes.has(String(s.code || '').toUpperCase())) {
                    parsed.services.push(clone(s));
                  }
                });
                parsed._groomingServicesV1Migrated = true;
                dirty = true;
              }
              if (!Array.isArray(parsed.groomings)) {
                parsed.groomings = clone(SEED_DATA.groomings);
                dirty = true;
              }
              if (!Number.isSafeInteger(parsed.nextGroomingSeq)) {
                parsed.nextGroomingSeq = SEED_DATA.nextGroomingSeq;
                dirty = true;
              }
              if (!parsed._groomingSeedV1Migrated) {
                const existingInvIds = new Set((parsed.invoices || []).map(i => i.id));
                SEED_DATA.invoices.filter(i => i.groomingId).forEach(inv => {
                  if (!existingInvIds.has(inv.id)) parsed.invoices.push(clone(inv));
                });
                parsed._groomingSeedV1Migrated = true;
                dirty = true;
              }
              if (!Array.isArray(parsed.supplierTypes) || !parsed.supplierTypes.length) {
                parsed.supplierTypes = clone(SEED_DATA.supplierTypes);
                dirty = true;
              }
              if (!Array.isArray(parsed.suppliers)) {
                parsed.suppliers = clone(SEED_DATA.suppliers);
                dirty = true;
              }
              if (!parsed._supplierMultiTypesV1Migrated) {
                const seedSupMap = new Map(SEED_DATA.suppliers.map(ss => [ss.id, ss]));
                (parsed.suppliers || []).forEach(s => {
                  const base = seedSupMap.get(s.id);
                  if (!Array.isArray(s.types) || !s.types.length) {
                    if (base && Array.isArray(base.types)) s.types = [...base.types];
                    else if (s.type) s.types = [s.type];
                    else s.types = [parsed.supplierTypes[0]?.name || 'Medicamentos / Distribuidor'];
                  }
                  delete s.type;
                  delete s.defaultIva;
                });
                parsed._supplierMultiTypesV1Migrated = true;
                dirty = true;
              }
              if (!parsed._supplierLinksV1Migrated) {
                ensureSupplierLinks(parsed);
                parsed._supplierLinksV1Migrated = true;
                dirty = true;
              }
              if (!parsed._clinicProfileV1Migrated) {
                parsed.clinic = parsed.clinic || clone(SEED_DATA.clinic);
                const sc = SEED_DATA.clinic;
                if (parsed.clinic.cif === 'B-87654321') parsed.clinic.cif = sc.cif;
                if (parsed.clinic.legalName === undefined) parsed.clinic.legalName = sc.legalName;
                if (parsed.clinic.sanitaryRegistry === undefined) parsed.clinic.sanitaryRegistry = sc.sanitaryRegistry;
                if (parsed.clinic.nimaCode === undefined) parsed.clinic.nimaCode = sc.nimaCode;
                if (parsed.clinic.streetAddress === undefined) parsed.clinic.streetAddress = sc.streetAddress;
                if (parsed.clinic.postalCode === undefined) parsed.clinic.postalCode = sc.postalCode;
                if (parsed.clinic.city === undefined) parsed.clinic.city = sc.city;
                if (parsed.clinic.province === undefined) parsed.clinic.province = sc.province;
                if (parsed.clinic.country === undefined) parsed.clinic.country = sc.country;
                if (parsed.clinic.emergencyPhone === undefined) parsed.clinic.emergencyPhone = sc.emergencyPhone;
                if (parsed.clinic.billingEmail === undefined) parsed.clinic.billingEmail = sc.billingEmail;
                if (parsed.clinic.website === undefined) parsed.clinic.website = sc.website;
                if (parsed.clinic.iban === undefined) parsed.clinic.iban = sc.iban;
                if (parsed.clinic.invoicePrefix === undefined) parsed.clinic.invoicePrefix = sc.invoicePrefix;
                if (parsed.clinic.quotePrefix === undefined) parsed.clinic.quotePrefix = sc.quotePrefix;
                if (parsed.clinic.invoiceFooter === undefined) parsed.clinic.invoiceFooter = sc.invoiceFooter;
                if (parsed.clinic.logoDataUrl === undefined) parsed.clinic.logoDataUrl = '';
                parsed._clinicProfileV1Migrated = true;
                dirty = true;
              }
              if (!Array.isArray(parsed.roomTypes) || !parsed.roomTypes.length) {
                parsed.roomTypes = clone(SEED_DATA.roomTypes);
                dirty = true;
              }
              if (!Array.isArray(parsed.rooms) || !parsed.rooms.length) {
                parsed.rooms = clone(SEED_DATA.rooms);
                dirty = true;
              }
              if (!parsed._roomsSeedV2Migrated) {
                ['room-8', 'room-9', 'room-10'].forEach(rid => {
                  const seedRoom = SEED_DATA.rooms.find(r => r.id === rid);
                  if (seedRoom && !parsed.rooms.some(r => r.id === rid || r.name.toLowerCase() === seedRoom.name.toLowerCase())) {
                    parsed.rooms.push(clone(seedRoom));
                  }
                });
                parsed._roomsSeedV2Migrated = true;
                dirty = true;
              }
              if (!parsed._roomTypesV2Migrated) {
                (parsed.rooms || []).forEach(r => {
                  if (r.type === 'Curas / Diagnóstico') r.type = 'Enfermería / Curas';
                  else if (r.type === 'Laboratorio / Rayos X') r.type = /lab/i.test(r.name || '') ? 'Laboratorio' : 'Rayos X';
                  else if (r.type === 'Recepción / Administración') r.type = /admin|despacho|oficina/i.test(r.name || '') ? 'Administración' : 'Recepción';
                });
                const nextTypes = [];
                const pushUnique = (item) => {
                  if (!nextTypes.some(x => x.name.toLowerCase() === item.name.toLowerCase())) nextTypes.push(item);
                };
                (parsed.roomTypes || []).forEach(t => {
                  if (t.name === 'Curas / Diagnóstico') {
                    pushUnique({ id: t.id || 'rt-cur', name: 'Enfermería / Curas' });
                  } else if (t.name === 'Laboratorio / Rayos X') {
                    pushUnique({ id: 'rt-lab', name: 'Laboratorio' });
                    pushUnique({ id: 'rt-rx', name: 'Rayos X' });
                    pushUnique({ id: 'rt-eco', name: 'Ecografías' });
                  } else if (t.name === 'Recepción / Administración') {
                    pushUnique({ id: 'rt-rec', name: 'Recepción' });
                    pushUnique({ id: 'rt-adm', name: 'Administración' });
                  } else {
                    pushUnique(t);
                  }
                });
                ['Enfermería / Curas', 'Laboratorio', 'Rayos X', 'Ecografías', 'Recepción', 'Administración'].forEach(reqName => {
                  const seedT = SEED_DATA.roomTypes.find(x => x.name === reqName);
                  if (seedT) pushUnique(clone(seedT));
                });
                parsed.roomTypes = nextTypes;
                parsed._roomTypesV2Migrated = true;
                dirty = true;
              }
              if (!parsed._clinicActivitiesV1Migrated) {
                parsed.clinic = parsed.clinic || clone(SEED_DATA.clinic);
                const sc = SEED_DATA.clinic;
                if (parsed.clinic.sanitaryRegistry === undefined) {
                  parsed.clinic.sanitaryRegistry = sc.sanitaryRegistry;
                }
                if (parsed.clinic.nimaCode === undefined) {
                  parsed.clinic.nimaCode = sc.nimaCode;
                }
                delete parsed.clinic.collegiateRegistry;
                if (parsed.clinic.legalForm === undefined) parsed.clinic.legalForm = sc.legalForm;
                if (parsed.clinic.differentiatedSectors === undefined) parsed.clinic.differentiatedSectors = !!sc.differentiatedSectors;
                if (parsed.clinic.commonExpensesRule === undefined) parsed.clinic.commonExpensesRule = sc.commonExpensesRule;
                if (parsed.clinic.provisionalProrrata === undefined) parsed.clinic.provisionalProrrata = sc.provisionalProrrata;
                if (parsed.clinic.separateSeriesByActivity === undefined) parsed.clinic.separateSeriesByActivity = !!sc.separateSeriesByActivity;
                if (parsed.clinic.fiscalNotes === undefined) parsed.clinic.fiscalNotes = sc.fiscalNotes || '';
                if (!Array.isArray(parsed.clinic.economicActivities) || !parsed.clinic.economicActivities.length) {
                  parsed.clinic.economicActivities = clone(sc.economicActivities);
                }
                parsed._clinicActivitiesV1Migrated = true;
                dirty = true;
              }
              if (!parsed._clinicFreelancerDefaultV1Migrated) {
                const sc = SEED_DATA.clinic;
                if (parsed.clinic && (parsed.clinic.cif === 'B87654323' || parsed.clinic.legalName === 'Clínica Veterinaria El Rocho S.L.P.')) {
                  parsed.clinic.legalName = sc.legalName;
                  parsed.clinic.cif = sc.cif;
                  parsed.clinic.invoiceFooter = sc.invoiceFooter;
                  parsed.clinic.legalForm = sc.legalForm;
                  parsed.clinic.differentiatedSectors = sc.differentiatedSectors;
                  parsed.clinic.separateSeriesByActivity = sc.separateSeriesByActivity;
                  parsed.clinic.economicActivities = clone(sc.economicActivities);
                }
                parsed._clinicFreelancerDefaultV1Migrated = true;
                dirty = true;
              }
              if (parsed.clinic && !parsed.clinic.seriesPeriodicity) {
                parsed.clinic.seriesPeriodicity = 'annual';
                dirty = true;
              }
              if (parsed.clinic && parsed.clinic.rectifyingPrefix === undefined) {
                parsed.clinic.rectifyingPrefix = SEED_DATA.clinic.rectifyingPrefix;
                dirty = true;
              }
              if (parsed.clinic && parsed.clinic.recapPrefix === undefined) {
                parsed.clinic.recapPrefix = SEED_DATA.clinic.recapPrefix;
                dirty = true;
              }
              if (!parsed._commonExpenseGroupsV1Migrated) {
                parsed.clinic = parsed.clinic || clone(SEED_DATA.clinic);
                if (!Array.isArray(parsed.clinic.commonExpenseGroups) || !parsed.clinic.commonExpenseGroups.length) {
                  parsed.clinic.commonExpenseGroups = clone(SEED_DATA.clinic.commonExpenseGroups);
                }
                parsed._commonExpenseGroupsV1Migrated = true;
                dirty = true;
              }
              if (!parsed._groomerStaffV1Migrated) {
                const staffList = Array.isArray(parsed.staff) ? parsed.staff : [];
                const hasGroomer = staffList.some(s => s.id === 'pel1' || /peluquer/i.test(String(s.category || '')));
                if (!hasGroomer) {
                  const seedGroomer = SEED_DATA.staff.find(s => s.id === 'pel1');
                  if (seedGroomer) staffList.push(clone(seedGroomer));
                  parsed.staff = staffList;
                }
                parsed._groomerStaffV1Migrated = true;
                dirty = true;
              }
              if (!parsed._defaultStaffSchedulesV1Migrated) {
                if (!parsed.staffSchedules || typeof parsed.staffSchedules !== 'object') parsed.staffSchedules = {};
                Object.entries(SEED_DATA.staffSchedules || {}).forEach(([id, week]) => {
                  const cur = parsed.staffSchedules[id];
                  const hasAnySlot = Array.isArray(cur) && cur.some(day => Array.isArray(day) && day.length > 0);
                  if (!hasAnySlot) parsed.staffSchedules[id] = clone(week);
                });
                parsed._defaultStaffSchedulesV1Migrated = true;
                dirty = true;
              }
              if (!parsed._defaultRestEventsV1Migrated) {
                if (!Array.isArray(parsed.restEvents) || !parsed.restEvents.length) {
                  parsed.restEvents = clone(SEED_DATA.restEvents || []);
                }
                parsed._defaultRestEventsV1Migrated = true;
                dirty = true;
              }
              if (!parsed._commerceStaffV1Migrated) {
                const seedSaleStaff = new Map((SEED_DATA.sales || []).map(s => [s.id, s.staff]));
                const seedGroomStaff = new Map((SEED_DATA.groomings || []).map(g => [g.id, g.staff]));
                (parsed.sales || []).forEach(s => {
                  if (s && s.staff === undefined && seedSaleStaff.has(s.id)) s.staff = seedSaleStaff.get(s.id);
                });
                (parsed.groomings || []).forEach(g => {
                  if (g && g.staff === undefined && seedGroomStaff.has(g.id)) g.staff = seedGroomStaff.get(g.id);
                });
                parsed._commerceStaffV1Migrated = true;
                dirty = true;
              }
              if (!parsed._stockMovementsV1Migrated) {
                if (!Array.isArray(parsed.stockMovements)) {
                  parsed.stockMovements = parsed._emptyDatabase ? [] : clone(SEED_DATA.stockMovements || []);
                }
                parsed._stockMovementsV1Migrated = true;
                dirty = true;
              }
              if (!parsed._expensesSeedV1Migrated) {
                ensureExpensesSeed(parsed);
                parsed._expensesSeedV1Migrated = true;
                dirty = true;
              }
              if (!parsed._tariffsV1Migrated) {
                ensureTariffsSeed(parsed);
                parsed._tariffsV1Migrated = true;
                dirty = true;
              }
              if (!parsed._notificationsV1Migrated) {
                ensureNotificationsSeed(parsed);
                parsed._notificationsV1Migrated = true;
                dirty = true;
              }
              if (!parsed._staffRec2V1Migrated && !parsed._emptyDatabase) {
                const staffList = Array.isArray(parsed.staff) ? parsed.staff : [];
                if (!staffList.some(s => s && s.id === 'rec2')) {
                  const seedRec2 = SEED_DATA.staff.find(s => s.id === 'rec2');
                  if (seedRec2) staffList.push(clone(seedRec2));
                  parsed.staff = staffList;
                }
                if (parsed.staffSchedules && !parsed.staffSchedules.rec2 && SEED_DATA.staffSchedules?.rec2) {
                  parsed.staffSchedules.rec2 = clone(SEED_DATA.staffSchedules.rec2);
                }
                parsed._staffRec2V1Migrated = true;
                dirty = true;
              }
              if (ensureTaxConfig(parsed)) dirty = true;
              if (ensureAuthState(parsed)) dirty = true;
              if (!parsed._seedRebasedTo && !parsed._emptyDatabase) {
                const hasLegacyRef = (parsed.appointments || []).some(a => a && a.id === 'C-2026-1142' && a.date === SEED_REF_ISO);
                if (hasLegacyRef) {
                  rebaseSeedDates(parsed);
                  dirty = true;
                } else {
                  parsed._seedRebasedTo = getTodayIso();
                  dirty = true;
                }
              }
              if (dirty) saveState(parsed);
              return parsed;
            }
          }
        } catch (e) {}
        const fresh = clone(SEED_DATA);
        ensureShelterPets(fresh);
        ensureSupplierLinks(fresh);
        ensureExpensesSeed(fresh);
        ensureTariffsSeed(fresh);
        ensureNotificationsSeed(fresh);
        ensureTaxConfig(fresh);
        ensureAuthState(fresh);
        fresh._expensesSeedV1Migrated = true;
        fresh._tariffsV1Migrated = true;
        fresh._notificationsV1Migrated = true;
        fresh._taxConfigV1Migrated = true;
        fresh._taxConfigIrpfClinicsV1Migrated = true;
        fresh._staffRec2V1Migrated = true;
        rebaseSeedDates(fresh);
        normalizeCashStateInPlace(fresh);
        saveState(fresh);
        return fresh;
      }

      function parseCashDateToIso(val) {
        const s = String(val || '').trim();
        if (!s) return '';
        if (/^\\d{4}-\\d{2}-\\d{2}/.test(s)) return s.slice(0, 10);
        const low = s.toLowerCase();
        let m = /^(\\d{1,2})[\\s\\/.-]+([a-záéíóú]{3,})\\.?[\\s\\/.-]+(\\d{4})/.exec(low);
        if (m) {
          const mo = ES_MONTHS_SHORT.indexOf(m[2].slice(0, 3));
          if (mo >= 0) return m[3] + '-' + String(mo + 1).padStart(2, '0') + '-' + String(Number(m[1])).padStart(2, '0');
        }
        m = /^(\\d{1,2})\\/(\\d{1,2})\\/(\\d{4})$/.exec(low);
        if (m) return m[3] + '-' + String(Number(m[2])).padStart(2, '0') + '-' + String(Number(m[1])).padStart(2, '0');
        return '';
      }

      function normalizeCashMethod(method) {
        const s = String(method || '').trim();
        if (/^met[áa]lico$/i.test(s) || /^efectivo$/i.test(s)) return 'Efectivo';
        return s || 'Efectivo';
      }

      function normalizeCashStateInPlace(st) {
        if (!st) return false;
        let changed = false;
        const todayIso = getTodayIso();
        if (!Array.isArray(st.pendingCashMovements)) {
          st.pendingCashMovements = [];
          changed = true;
        }
        if (st.cashSession) {
          const sIso = parseCashDateToIso(st.cashSession.dateIso || st.cashSession.date) || todayIso;
          if (st.cashSession.dateIso !== sIso) { st.cashSession.dateIso = sIso; changed = true; }
          if (!st.cashSession.date || /^\\d{4}-\\d{2}-\\d{2}$/.test(String(st.cashSession.date).trim())) {
            st.cashSession.date = formatIsoToEsShort(sIso);
            changed = true;
          }
          if (!Array.isArray(st.cashSession.movements)) { st.cashSession.movements = []; changed = true; }
          st.cashSession.movements.forEach(m => {
            if (!m) return;
            const mIso = parseCashDateToIso(m.dateIso) || sIso;
            if (m.dateIso !== mIso) { m.dateIso = mIso; changed = true; }
            const normM = normalizeCashMethod(m.method);
            if (m.method !== normM) { m.method = normM; changed = true; }
          });
        }
        st.pendingCashMovements.forEach(m => {
          if (!m) return;
          const mIso = parseCashDateToIso(m.dateIso) || todayIso;
          if (m.dateIso !== mIso) { m.dateIso = mIso; changed = true; }
          const normM = normalizeCashMethod(m.method);
          if (m.method !== normM) { m.method = normM; changed = true; }
        });
        (st.cashClosings || []).forEach(c => {
          if (!c) return;
          const cIso = parseCashDateToIso(c.dateIso || c.date) || todayIso;
          if (c.dateIso !== cIso) { c.dateIso = cIso; changed = true; }
          if (!c.closedAtDateIso) { c.closedAtDateIso = cIso; changed = true; }
        });
        // Asignar número de turno por fecha si faltara (orden cronológico: los más antiguos son Turno 1)
        const byDayClosings = new Map();
        [...(st.cashClosings || [])].reverse().forEach(c => {
          if (!c) return;
          const d = c.dateIso || todayIso;
          const list = byDayClosings.get(d) || [];
          list.push(c);
          byDayClosings.set(d, list);
          if (!Number.isInteger(c.shiftNumber) || c.shiftNumber < 1) {
            c.shiftNumber = list.length;
            changed = true;
          }
        });
        if (st.cashSession) {
          const sIso = st.cashSession.dateIso || todayIso;
          const existingSameDay = (byDayClosings.get(sIso) || []).length;
          if (!Number.isInteger(st.cashSession.shiftNumber) || st.cashSession.shiftNumber < 1) {
            st.cashSession.shiftNumber = st.cashSession.isOpen ? (existingSameDay + 1) : Math.max(1, existingSameDay);
            changed = true;
          }
        }
        return changed;
      }

      function getCashStatusInfo() {
        const todayIso = getTodayIso();
        const todayLabel = formatIsoToEsShort(todayIso);
        const sess = state.cashSession || { isOpen: false, dateIso: todayIso, date: todayLabel, shiftNumber: 1, movements: [], nextDayFloat: 150 };
        const sessionDateIso = parseCashDateToIso(sess.dateIso || sess.date) || todayIso;
        const sessionDateLabel = sess.date || formatIsoToEsShort(sessionDateIso);
        const movs = Array.isArray(sess.movements) ? sess.movements : [];
        const isOpen = Boolean(sess.isOpen);
        const isOverdue = Boolean(isOpen && sessionDateIso < todayIso);
        const laterDayMovements = isOpen
          ? movs.filter(m => m && m.type !== 'opening' && (parseCashDateToIso(m.dateIso) || sessionDateIso) > sessionDateIso)
          : [];
        const pendingQueue = Array.isArray(state.pendingCashMovements) ? state.pendingCashMovements : [];
        const pendingQueueTotal = Number(pendingQueue.reduce((s, m) => s + (Number(m.amount) || 0), 0).toFixed(2));
        const pendingCashTotal = Number(pendingQueue.filter(m => normalizeCashMethod(m.method) === 'Efectivo').reduce((s, m) => s + (Number(m.amount) || 0), 0).toFixed(2));
        const lastClosing = (state.cashClosings || [])[0] || null;
        const todayClosings = (state.cashClosings || []).filter(c => c && (parseCashDateToIso(c.dateIso || c.date) || '') === todayIso);
        const todayClosingsCount = todayClosings.length;
        const nextShiftNumberForToday = todayClosingsCount + 1;
        const currentShiftNumber = Math.max(1, Number(sess.shiftNumber) || 1);
        const lastLeftFloat = Number(sess.nextDayFloat ?? lastClosing?.leftForNextDay ?? 150);
        const [sy, sm, sd] = sessionDateIso.split('-').map(Number);
        const [ty, tm, td] = todayIso.split('-').map(Number);
        const daysOpen = Math.max(0, Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(sy, sm - 1, sd)) / 86400000));
        return {
          todayIso,
          todayLabel,
          isOpen,
          sessionDateIso,
          sessionDateLabel,
          currentShiftNumber,
          todayClosings,
          todayClosingsCount,
          nextShiftNumberForToday,
          isOverdue,
          daysOpen,
          hasLaterDayMovements: laterDayMovements.length > 0,
          laterDayMovements,
          pendingQueue,
          pendingQueueCount: pendingQueue.length,
          pendingQueueTotal,
          pendingCashTotal,
          lastClosing,
          lastLeftFloat: Number.isFinite(lastLeftFloat) ? Math.max(0, lastLeftFloat) : 150,
          canManageCash: typeof canAction === 'function' ? canAction('manageCash') : true,
        };
      }
      window.getCashStatusInfo = getCashStatusInfo;

      function openCashSessionNow(opts = {}) {
        const info = getCashStatusInfo();
        const initFloat = Math.max(0, Number(opts.openingFloat ?? info.lastLeftFloat ?? 150) || 0);
        const dateIso = parseCashDateToIso(opts.dateIso) || getTodayIso();
        const dateLabel = formatIsoToEsShort(dateIso);
        const nowT = opts.time || getNowTimeHHMM();
        const byUser = opts.by || getActiveUserStaff().name;
        const carryMovements = Array.isArray(opts.carryMovements) ? opts.carryMovements : [];
        const pendingList = Array.isArray(state.pendingCashMovements) ? [...state.pendingCashMovements] : [];
        const sameDayClosingsCount = (state.cashClosings || []).filter(c => c && (parseCashDateToIso(c.dateIso || c.date) || '') === dateIso).length;
        const shiftNumber = Math.max(1, Number(opts.shiftNumber) || (sameDayClosingsCount + 1));
        const openingMov = {
          id: 'mov-open-' + Date.now(),
          dateIso,
          time: nowT,
          type: 'opening',
          method: 'Efectivo',
          label: shiftNumber > 1 ? ('Fondo de cambio inicial · Turno ' + shiftNumber) : 'Fondo de cambio inicial en cajón',
          clientName: state.clinic.name,
          docRef: '',
          amount: Number(initFloat.toFixed(2)),
          by: byUser,
        };
        const incorporated = pendingList.map(m => ({ ...m, incorporatedFromPending: true }));
        const carried = carryMovements.map(m => ({ ...m }));
        state.cashSession = {
          id: 'CAJA-' + Date.now(),
          date: dateLabel,
          dateIso,
          shiftNumber,
          openedAt: nowT,
          openedBy: byUser,
          openingFloat: Number(initFloat.toFixed(2)),
          isOpen: true,
          nextDayFloat: Number(initFloat.toFixed(2)),
          movements: [openingMov, ...incorporated, ...carried],
        };
        state.pendingCashMovements = [];
        saveState(state);
        if (typeof window.refreshCashShellIndicators === 'function') window.refreshCashShellIndicators();
        return {
          incorporatedPendingCount: incorporated.length,
          carriedCount: carried.length,
          openingFloat: Number(initFloat.toFixed(2)),
          shiftNumber,
        };
      }
      window.openCashSessionNow = openCashSessionNow;

      function registerCashMovementSafe(movement, opts = {}) {
        const info = getCashStatusInfo();
        const mov = {
          id: movement.id || ('mov-' + Date.now() + '-' + Math.floor(Math.random() * 1000)),
          dateIso: parseCashDateToIso(movement.dateIso) || getTodayIso(),
          time: movement.time || getNowTimeHHMM(),
          type: movement.type || 'payment',
          method: normalizeCashMethod(movement.method),
          label: movement.label || '',
          clientName: movement.clientName || '',
          docRef: movement.docRef || '',
          amount: Number((Number(movement.amount) || 0).toFixed(2)),
          by: movement.by || getActiveUserStaff().name,
        };
        if (movement.originExpenseId) mov.originExpenseId = movement.originExpenseId;

        if (state.cashSession && state.cashSession.isOpen) {
          state.cashSession.movements = state.cashSession.movements || [];
          state.cashSession.movements.push(mov);
          if (typeof window.refreshCashShellIndicators === 'function') window.refreshCashShellIndicators();
          return { destination: 'session', overdue: info.isOverdue, movement: mov };
        }
        if (opts.allowAutoOpen && info.canManageCash) {
          const opened = openCashSessionNow({ openingFloat: opts.openingFloat ?? info.lastLeftFloat });
          state.cashSession.movements.push(mov);
          if (typeof window.refreshCashShellIndicators === 'function') window.refreshCashShellIndicators();
          return { destination: 'opened_and_session', opened, movement: mov };
        }
        state.pendingCashMovements = state.pendingCashMovements || [];
        state.pendingCashMovements.push(mov);
        if (typeof window.refreshCashShellIndicators === 'function') window.refreshCashShellIndicators();
        return { destination: 'pending_queue', movement: mov };
      }
      window.registerCashMovementSafe = registerCashMovementSafe;

      function removeCashMovementById(movId) {
        if (!movId) return false;
        let removed = false;
        if (state.cashSession && Array.isArray(state.cashSession.movements)) {
          const i = state.cashSession.movements.findIndex(m => m && m.id === movId);
          if (i >= 0) { state.cashSession.movements.splice(i, 1); removed = true; }
        }
        if (Array.isArray(state.pendingCashMovements)) {
          const j = state.pendingCashMovements.findIndex(m => m && m.id === movId);
          if (j >= 0) { state.pendingCashMovements.splice(j, 1); removed = true; }
        }
        if (removed && typeof window.refreshCashShellIndicators === 'function') window.refreshCashShellIndicators();
        return removed;
      }
      window.removeCashMovementById = removeCashMovementById;

${renderNotificationsRuntimeJs()}
${renderAuthRuntimeJs()}

      const TARIFF_GENERAL_ID = 'tariff-general';

      function ensureTariffsSeed(st) {
        if (!st) return;
        const defaultTariff = {
          id: TARIFF_GENERAL_ID,
          name: 'Tarifa general (PVP)',
          isDefault: true,
          active: true,
          notes: 'Tarifa estándar al público (PVP con impuestos incluidos). Se aplica por defecto a los clientes sin tarifa especial asignada.',
          areaRules: [],
          itemRules: [],
        };
        if (!Array.isArray(st.tariffs) || !st.tariffs.length) {
          st.tariffs = st._emptyDatabase ? [defaultTariff] : clone(SEED_DATA.tariffs || [defaultTariff]);
        }
        // Garantizar siempre Tarifa general (PVP) bloqueada y activa en primera posición
        let genIdx = st.tariffs.findIndex(t => t && (t.id === TARIFF_GENERAL_ID || t.isDefault));
        if (genIdx < 0) {
          st.tariffs.unshift(defaultTariff);
        } else {
          const gen = st.tariffs[genIdx];
          gen.id = TARIFF_GENERAL_ID;
          gen.name = 'Tarifa general (PVP)';
          gen.isDefault = true;
          gen.active = true;
          gen.areaRules = [];
          gen.itemRules = [];
          if (genIdx > 0) {
            st.tariffs.splice(genIdx, 1);
            st.tariffs.unshift(gen);
          }
        }
        st.tariffs.forEach(t => {
          if (!t) return;
          if (t.id !== TARIFF_GENERAL_ID) t.isDefault = false;
          if (t.active === undefined) t.active = true;
          if (!Array.isArray(t.areaRules)) t.areaRules = [];
          if (!Array.isArray(t.itemRules)) t.itemRules = [];
          if (t.notes === undefined) t.notes = '';
        });
        const hasProt = st.tariffs.some(t => t.id === 'tariff-protectoras');
        (st.clients || []).forEach(c => {
          if (!c) return;
          if (!c.tariffId) {
            const isSh = c.type === 'Refugio / Protectora' || c.type === 'Protectora' || c.id === 'cli-shelter';
            c.tariffId = (isSh && hasProt) ? 'tariff-protectoras' : TARIFF_GENERAL_ID;
          }
        });
        (st.services || []).forEach(s => { if (s && 'shelterPvp' in s) delete s.shelterPvp; });
      }

      function getTariffs() {
        ensureTariffsSeed(state);
        return state.tariffs || [];
      }

      function getTariffById(tariffId) {
        const list = getTariffs();
        return list.find(t => t.id === tariffId) || list.find(t => t.id === TARIFF_GENERAL_ID) || list[0];
      }

      function getClientTariff(clientOrId) {
        const cli = typeof clientOrId === 'string' ? getClientById(clientOrId) : clientOrId;
        const general = getTariffById(TARIFF_GENERAL_ID);
        if (!cli || !cli.tariffId || cli.tariffId === TARIFF_GENERAL_ID) {
          return { tariff: general, assignedTariff: general, isSpecial: false, isInactiveAssigned: false };
        }
        const assigned = getTariffs().find(t => t.id === cli.tariffId);
        if (!assigned || assigned.isDefault) {
          return { tariff: general, assignedTariff: general, isSpecial: false, isInactiveAssigned: false };
        }
        if (!assigned.active) {
          return { tariff: general, assignedTariff: assigned, isSpecial: false, isInactiveAssigned: true };
        }
        return { tariff: assigned, assignedTariff: assigned, isSpecial: true, isInactiveAssigned: false };
      }

      function resolveServiceArea(srv) {
        if (!srv) return 'vet';
        const st = (state.serviceTypes || []).find(t => t.name === srv.type);
        if (st && st.activityId === 'grooming') return 'grooming';
        return /peluquer/i.test(String(srv.type || '')) ? 'grooming' : 'vet';
      }

      function applyTariffRule(basePvp, rule) {
        const pvp = Math.max(0, Number(basePvp) || 0);
        if (!rule) return Math.round(pvp * 100) / 100;
        const val = Math.max(0, Number(rule.value) || 0);
        let out = pvp;
        if (rule.mode === 'percent') out = pvp * (1 - Math.min(100, val) / 100);
        else if (rule.mode === 'fixed_discount') out = Math.max(0, pvp - val);
        else if (rule.mode === 'fixed_price') out = Math.max(0, val);
        return Math.round(out * 100) / 100;
      }

      function resolveTariffPrice({ tariff, kind = 'service', itemId = '', area = 'vet', catalogPvp = 0 }) {
        const base = Math.round(Math.max(0, Number(catalogPvp) || 0) * 100) / 100;
        if (!tariff || tariff.isDefault || !tariff.active) {
          return { price: base, catalogPvp: base, applied: false, tariffId: TARIFF_GENERAL_ID, tariffName: 'Tarifa general (PVP)', ruleSource: null, rule: null, saved: 0 };
        }
        const itemRule = itemId ? (tariff.itemRules || []).find(r => r.kind === kind && r.itemId === itemId) : null;
        const areaRule = (tariff.areaRules || []).find(r => r.area === area) || null;
        const rule = itemRule || areaRule;
        if (!rule) {
          return { price: base, catalogPvp: base, applied: false, tariffId: tariff.id, tariffName: tariff.name, ruleSource: null, rule: null, saved: 0 };
        }
        const price = applyTariffRule(base, rule);
        const applied = Math.abs(price - base) > 0.004 || rule.mode === 'fixed_price';
        return {
          price,
          catalogPvp: base,
          applied,
          tariffId: applied ? tariff.id : TARIFF_GENERAL_ID,
          tariffName: applied ? tariff.name : 'Tarifa general (PVP)',
          ruleSource: itemRule ? 'item' : 'area',
          rule,
          saved: Math.round((base - price) * 100) / 100,
        };
      }

      function resolveClientItemPrice(clientOrId, { kind = 'service', itemId = '', area = 'vet', catalogPvp = 0, ignoreTariff = false } = {}) {
        const base = Math.round(Math.max(0, Number(catalogPvp) || 0) * 100) / 100;
        if (ignoreTariff) {
          return { price: base, catalogPvp: base, applied: false, tariffId: TARIFF_GENERAL_ID, tariffName: 'Tarifa general (PVP)', ruleSource: null, rule: null, saved: 0 };
        }
        const { tariff, isSpecial } = getClientTariff(clientOrId);
        if (!isSpecial) {
          return { price: base, catalogPvp: base, applied: false, tariffId: TARIFF_GENERAL_ID, tariffName: 'Tarifa general (PVP)', ruleSource: null, rule: null, saved: 0 };
        }
        return resolveTariffPrice({ tariff, kind, itemId, area, catalogPvp: base });
      }

      function getInvoiceAppliedTariffNames(inv) {
        if (!inv) return [];
        const names = [];
        const add = n => { const s = String(n || '').trim(); if (s && s !== 'Tarifa general (PVP)' && !names.includes(s)) names.push(s); };
        if (inv.appliedTariffName) add(inv.appliedTariffName);
        for (const it of (inv.items || [])) {
          if (it && it.tariffName) add(it.tariffName);
        }
        return names;
      }

      function ensureExpensesSeed(st) {
        if (!st) return;
        if (st._emptyDatabase) {
          st.expenses ??= [];
          st.ivaRegularizations ??= [];
          st.recurringExpenses ??= [];
          return;
        }
        const pad2 = n => String(n).padStart(2, '0');
        const cents = n => Math.round(Number(n) * 100);
        const qOf = m => Math.ceil(m / 3);
        const surcharge = r => ({ 21: 5.2, 10: 1.4, 4: 0.5 }[r] || 0);
        const cat = {
          amort: 'Amortizaciones.',
          rent: 'Arrendamientos y cánones.',
          stock: 'Consumos de explotación (compra de existencias).',
          external: 'Otros servicios exteriores.',
          professional: 'Servicios de profesionales independientes.',
          utilities: 'Suministros (Electricidad, agua, gas, telefonía e internet)',
        };
        const sups = (st.suppliers || []).map(x => x.name);
        const clinicCfg = st.clinic || SEED_DATA.clinic;
        const allActs = clinicCfg.economicActivities || SEED_DATA.clinic.economicActivities || [];
        const activeActs = allActs.filter(a => a.enabled !== false);
        const commonGroups = Array.isArray(clinicCfg.commonExpenseGroups) ? clinicCfg.commonExpenseGroups : (SEED_DATA.clinic.commonExpenseGroups || []);
        const mkExp = (date, number, supplier, concept, base, rate, ret = 0) => {
          const vat = Math.round(base * rate / 100);
          return { date, number, supplier, concept, base, rate, ret, vat, total: base + vat - ret };
        };
        const isFresh = !Array.isArray(st.expenses);
        if (isFresh) {
          st.expenses = [
            ...[[1,1,0,85,10],[4,3,1,76,21],[7,4,11,94,21],[10,2,0,165,21],[10,6,4,118,21],[11,7,9,180,21,27],[11,5,11,32,21],[12,0,0,128.4,10],[12,6,4,83.5,21],[12,3,1,45,21],[12,7,9,120,21,18],[12,4,11,90,21],[12,2,0,68,21],[12,1,0,92,10]].map(([m,s,c,b,r,t=0],i) =>
              mkExp('2026-' + pad2(m) + '-' + pad2(i + 2), 'FV-26-' + (1041 + i), sups[s] || 'Proveedor clínico', ({ 0: cat.stock, 1: cat.stock, 4: cat.utilities, 9: cat.professional, 11: cat.external })[c], cents(b), r, cents(t))
            ),
            {
              ...mkExp('2026-03-18', 'FV-26-1055', sups[3] || 'B. Braun VetCare', cat.amort, cents(2650), 21, 0),
              _seedAct: 'vet',
              _seedDesc: 'Autoclave de sobremesa Clase B 18L',
              paymentStatus: 'Pagada',
              paymentMethod: 'Transferencia',
              asset: { id: 'ast-autoclave-2026', assetDesc: 'Autoclave de sobremesa Clase B 18L', amort: 12, yearsRE: 5, assetType: 'Maquinaria', notes: 'Quirófano · Garantía 3 años', offDate: '' },
            },
            {
              ...mkExp('2026-09-14', 'FV-26-1056', sups[1] || 'Centauro Veterinaria', cat.stock, cents(112.5), 21, 0),
              _seedAct: 'grooming',
              _seedDesc: 'Cosmética dermatológica y cuchillas de peluquería',
              paymentStatus: 'Pendiente',
              paymentMethod: 'Recibo domiciliado (SEPA)',
            },
            {
              ...mkExp('2025-05-10', 'FV-25-0812', sups[0] || 'Distrivet · Covetrus', cat.amort, cents(3800), 21, 0),
              _seedAct: 'vet',
              _seedDesc: 'Ecógrafo portátil Doppler veterinario',
              paymentStatus: 'Pagada',
              paymentMethod: 'Transferencia',
              asset: { id: 'ast-ecografo-2025', assetDesc: 'Ecógrafo portátil Doppler veterinario', amort: 12, yearsRE: 4, assetType: 'Maquinaria', notes: 'Sala de imagen y consulta 2', offDate: '' },
            },
            ...[
              ['2025-06-30', 2, 'AMORT-2025-T2-01', 6514, 'Prorrateo alta 10/05/2025 (52/91 días)'],
              ['2025-09-30', 3, 'AMORT-2025-T3-01', 11400, ''],
              ['2025-12-31', 4, 'AMORT-2025-T4-01', 11400, ''],
            ].map(([d, tq, num, amt, note]) => ({
              date: d, receiptDate: '', docType: 'Asiento de amortización', operationType: 'Nacional',
              number: num, supplier: 'Amortización inmovilizado',
              activity: 'vet', activityName: activeActs.find(a => a.id === 'vet')?.name || 'Veterinaria',
              fy: 2025, fq: tq, paymentStatus: 'No aplica', paymentMethod: '—', cashMovementId: '',
              isAmortization: true, amortAssetId: 'ast-ecografo-2025',
              amortAssetKey: '2025-05-10|FV-25-0812|' + (sups[0] || 'Distrivet · Covetrus'),
              amortOrigin: 'auto', amortOriginalCents: amt, amortNote: note,
              attachment: null, asset: null, concept: cat.amort,
              lines: [{ desc: 'Amortización T' + tq + '/2025 · Ecógrafo portátil Doppler veterinario' + (note ? ' · ' + note : ''), source: 'price', qty: 1, price: amt, pvp: amt, base: amt, rate: 0, reRate: 0, vat: 0, re: 0, total: amt }],
              base: amt, vat: 0, re: 0, ret: 0, total: amt,
            })),
          ];
          for (const x of st.expenses) {
            x.fy ??= Number(String(x.date || '').slice(0, 4)) || 2026;
            x.fq ??= qOf(Number(String(x.date || '').slice(5, 7)) || 1);
            x.docType ??= x.isAmortization ? 'Asiento de amortización' : 'Factura ordinaria';
            x.operationType ??= 'Nacional';
            x.receiptDate ??= '';
            x.paymentStatus ??= x.isAmortization ? 'No aplica' : 'Pagada';
            if (!x.paymentMethod) {
              const supObj = (st.suppliers || []).find(s => s.name === x.supplier);
              x.paymentMethod = x.isAmortization ? '—' : (supObj?.paymentMethod === 'Contado / Efectivo' ? 'Efectivo' : (supObj?.paymentMethod || 'Transferencia'));
            }
            if (x.lines) continue;
            const id = x._seedAct || (['sup7', 'sup8'].some(k => (st.suppliers || []).some(s => s.id === k && s.name === x.supplier)) ? 'common' : (x.supplier === sups[2] ? 'shop' : 'vet'));
            const act = activeActs.find(a => a.id === id);
            const cg = commonGroups.find(g => g.id === id);
            x.activity = act?.id || (cg ? cg.id : '');
            x.activityName = act?.name || (cg ? cg.name : 'Sin asignar');
            const reRate = act?.ivaRegime === 'Recargo de equivalencia' ? surcharge(x.rate) : 0;
            x.re = Math.round(x.base * Math.round(reRate * 10) / 1000);
            x.total += x.re;
            x.lines = [{ desc: x._seedDesc || '', qty: 1, price: x.base, base: x.base, rate: x.rate, vat: x.vat, reRate, re: x.re, total: x.total + x.ret }];
            delete x._seedAct;
            delete x._seedDesc;
          }
        }
        st.ivaRegularizations ??= [];
        if (!Array.isArray(st.recurringExpenses)) {
          st.recurringExpenses = [
            { id: 'rec-1', name: 'Alquiler local clínica', supplier: 'Patrimonial El Rocho S.L.', activity: commonGroups[0]?.id || 'vet', concept: cat.rent, freq: 'Mensual', day: 1, paymentMethod: 'Transferencia', base: cents(1100), rate: 21, ret: cents(209), active: true, lastGenerated: '' },
            { id: 'rec-2', name: 'Suministro eléctrico clínica', supplier: sups[6] || 'Iberdrola Energía', activity: commonGroups[0]?.id || 'vet', concept: cat.utilities, freq: 'Mensual', day: 5, paymentMethod: 'Recibo domiciliado (SEPA)', base: cents(95), rate: 21, ret: 0, active: true, lastGenerated: '2026-12' },
            { id: 'rec-3', name: 'Asesoría fiscal y laboral', supplier: sups[7] || 'Gestoría Fiscal Sur', activity: commonGroups[0]?.id || 'vet', concept: cat.professional, freq: 'Mensual', day: 10, paymentMethod: 'Recibo domiciliado (SEPA)', base: cents(120), rate: 21, ret: cents(18), active: true, lastGenerated: '2026-12' },
            { id: 'rec-4', name: 'Recogida residuos biosanitarios', supplier: sups[5] || 'Envialia Clínicas', activity: 'vet', concept: cat.external, freq: 'Trimestral', day: 15, paymentMethod: 'Recibo domiciliado (SEPA)', base: cents(78), rate: 21, ret: 0, active: true, lastGenerated: '2026-11' },
          ];
        }
      }

      function ensureSupplierLinks(st) {
        (st.medications || []).forEach(m => {
          if (m.supplierId === undefined) {
            if (/braun/i.test(m.lab || '')) m.supplierId = 'sup4';
            else if (/elanco|vetoquinol|karizoo/i.test(m.lab || '')) m.supplierId = 'sup2';
            else m.supplierId = 'sup1';
          }
        });
        (st.products || []).forEach(p => {
          if (p.supplierId === undefined) {
            if (/royal canin|hill|affinity|purina/i.test(p.brand || '')) p.supplierId = 'sup3';
            else if (/braun/i.test(p.brand || '')) p.supplierId = 'sup4';
            else p.supplierId = 'sup2';
          }
        });
      }

      function saveState(st) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
      }

      ${addInvoiceExamples.toString()}
      ${economicDrafts.toString()}
      const state = loadState();
      const drafts = economicDrafts(state);
      const examplesAdded = addInvoiceExamples(state);
      if (drafts.migrate() || examplesAdded) saveState(state);
      function nextClinicalId(kind, prefix, floor) {
        state.clinicalCounters ??= {};
        let last = Math.max(state.clinicalCounters[kind] || 0, floor);
        for (const row of state[kind]) {
          if (!row.id.startsWith(prefix)) continue;
          const number = Number(row.id.slice(prefix.length));
          if (Number.isSafeInteger(number)) last = Math.max(last,number);
        }
        state.clinicalCounters[kind] = last + 1;
        return prefix + (last + 1);
      }
      const urlParams = new URLSearchParams(window.location.search);

      function fmtEuro(n) {
        const val = Number.isFinite(n) ? n : 0;
        return val.toFixed(2).replace('.', ',') + ' €';
      }

      function escHtml(s) {
        return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      function getClientById(id) {
        if (id === 'walkin') return { id: 'walkin', name: 'Cliente de paso', type: 'Mostrador', dni: '—', phone: '—', phone2: '', email: '—', address: '—' };
        return state.clients.find(c => c.id === id) || state.clients[0] || { id: '', name: '—', type: 'Particular', dni: '—', phone: '—', phone2: '', email: '—', address: '—' };
      }

      const PET_HABITAT_OPTIONS = [
        'Interior / Piso · Actividad baja',
        'Interior / Piso · Actividad moderada',
        'Interior con paseos frecuentes · Actividad alta',
        'Vivienda con jardín / Exterior controlado',
        'Exterior / Rural · Actividad alta',
        'Interior estricto (Indoor · sin salida)',
        'Interior / Exterior (acceso libre)',
        'Colectividad / Refugio / Residencia',
      ];

      function getSpeciesCatalog() {
        return Array.isArray(state.speciesCatalog) && state.speciesCatalog.length
          ? state.speciesCatalog
          : SEED_DATA.speciesCatalog;
      }

      function getBreedsForSpecies(speciesName) {
        const sp = getSpeciesCatalog().find(s => s.name === speciesName);
        return sp && Array.isArray(sp.breeds)
          ? [...sp.breeds].sort((a, b) => a.name.localeCompare(b.name, 'es'))
          : [];
      }

      function temperamentBadgeClass(t) {
        if (t === 'Tranquilo') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (t === 'Nervioso' || t === 'Miedoso') return 'bg-status-waiting-bg text-status-waiting-fg';
        if (t === 'Reactivo') return 'bg-light-error-container text-light-on-error-container';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      const HOSPITAL_CLOSED_STATUSES = ['Alta médica', 'Alta voluntaria', 'Derivación', 'Fallecimiento', 'Anulada'];

      function isHospitalStayClosed(status) {
        return HOSPITAL_CLOSED_STATUSES.includes(status);
      }

      function getActiveHospitalStayForPet(petId) {
        if (!petId) return null;
        const stay = (state.hospitalStays || []).find(s => s.petId === petId && !isHospitalStayClosed(s.status));
        if (!stay) return null;
        const cage = (state.hospitalCages || []).find(c => c.id === stay.cageId) || null;
        return { stay, cage };
      }

      function hospitalStayPillClass(status) {
        if (status === 'Crítico' || status === 'Fallecimiento') return 'bg-light-error-container text-light-on-error-container';
        if (status === 'Observación' || status === 'Alta voluntaria' || status === 'Derivación') return 'bg-status-waiting-bg text-status-waiting-fg';
        if (status === 'Alta pendiente' || status === 'Alta médica') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (status === 'Anulada') return 'bg-light-surface-container text-light-outline';
        return 'bg-status-consulting-bg text-status-consulting-fg';
      }

      function getDefaultHospitalDailyRate(clientId) {
        const hospSrv = getActiveServices('Hospitalización')[0];
        if (!hospSrv) return 58;
        const res = resolveClientItemPrice(clientId, {
          kind: 'service',
          itemId: hospSrv.id,
          area: 'vet',
          catalogPvp: Number(hospSrv.pvp || 58),
        });
        return Number(res.price);
      }

      function parseSpanishShortDate(str) {
        const m = String(str || '').trim().toLowerCase().match(/^(\\d{1,2})\\s+([a-záéíóú]{3,})\\s+(\\d{4})/);
        if (!m) return null;
        const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
        const mo = months.indexOf(m[2].slice(0, 3));
        if (mo < 0) return null;
        return new Date(Date.UTC(Number(m[3]), mo, Number(m[1])));
      }

      function estimateHospitalStayDays(stay) {
        const start = parseSpanishShortDate(stay?.admittedAt);
        const end = parseSpanishShortDate(stay?.dischargedAt) || parseSpanishShortDate(getTodayEsShort());
        if (!start || !end) return 1;
        const diff = Math.round((end.getTime() - start.getTime()) / 86400000);
        return Math.max(1, diff || 1);
      }

      function getHospitalStayBillingSummary(stay) {
        if (!stay) return null;
        if (stay.status === 'Anulada') {
          return { label: 'Anulada · sin cargo', cls: 'bg-light-surface-container text-light-outline', visitId: null, invoiceId: null };
        }
        if (!isHospitalStayClosed(stay.status)) return null;
        if (stay.dischargeVisitId) {
          const v = (state.visits || []).find(x => x.id === stay.dischargeVisitId);
          const doc = v ? (state.invoices || []).find(i => i.id === v.invoiceId || i.visitId === v.id) : null;
          if (doc && !doc.isDraft) {
            return { label: 'Facturada · ' + doc.id, cls: 'bg-status-confirmed-bg text-status-confirmed-fg', visitId: v.id, invoiceId: doc.id };
          }
          if (v && v.billingStatus === 'Sin cargo') {
            return { label: 'En consulta · Sin cargo', cls: 'bg-light-surface-container text-light-outline', visitId: v.id, invoiceId: null };
          }
          if (v) {
            return { label: doc ? 'En consulta · Borrador' : 'En consulta (' + (v.status || 'En consulta') + ')', cls: 'bg-status-waiting-bg text-status-waiting-fg', visitId: v.id, invoiceId: doc?.id || null };
          }
        }
        if (stay.billingMode === 'no_visit' || stay.billingMode === 'included') {
          return { label: 'Sin cargo / Incluida', cls: 'bg-light-surface-container text-light-outline', visitId: stay.dischargeVisitId || null, invoiceId: null };
        }
        return { label: 'Sin vínculo contable', cls: 'bg-light-surface-container text-light-outline', visitId: null, invoiceId: null };
      }

      function getEligibleVisitsForHospitalDischarge(petId) {
        if (!petId) return [];
        const draftsApi = economicDrafts(state);
        return (state.visits || [])
          .filter(v => v.petId === petId && v.type !== 'Gestión administrativa' && !draftsApi.locked(v))
          .sort((a, b) => {
            const aOpen = a.status !== 'Finalizada' ? 0 : 1;
            const bOpen = b.status !== 'Finalizada' ? 0 : 1;
            if (aOpen !== bOpen) return aOpen - bOpen;
            return String(b.id || '').localeCompare(String(a.id || ''));
          });
      }

      function createHospitalAdmission({ petId, cageId, vet, status, reason, fluidRate, dietPlan, estimatedDailyRate, admissionVisitId }) {
        const pet = getPetById(petId);
        const cage = (state.hospitalCages || []).find(c => c.id === cageId && c.status === 'Disponible');
        if (!pet) throw new Error('Selecciona un paciente válido.');
        if (getActiveHospitalStayForPet(pet.id)) throw new Error('Este paciente ya tiene un ingreso activo.');
        if (!cage) throw new Error('La jaula seleccionada no está disponible.');
        const nowT = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        const todayIso = getTodayIso();
        const todayShort = formatIsoToEsShort(todayIso);
        const tomorrowShort = formatIsoToEsShort(addDaysToIso(todayIso, 1));
        const stayId = 'H-' + todayIso.slice(0, 4) + '-' + String(state.nextHospitalSeq++).padStart(4, '0');
        const rate = Number.isFinite(Number(estimatedDailyRate)) && Number(estimatedDailyRate) >= 0
          ? Number(estimatedDailyRate)
          : getDefaultHospitalDailyRate(pet.clientId);
        const created = {
          id: stayId,
          cageId: cage.id,
          petId: pet.id,
          clientId: pet.clientId,
          vet: String(vet || '').trim(),
          admittedAt: todayShort + ' · ' + nowT,
          expectedDischarge: tomorrowShort,
          dischargedAt: '',
          status: status || 'Ingresado',
          reason: String(reason || '').trim() || 'Ingreso hospitalario',
          fluidRate: String(fluidRate || '').trim(),
          dietPlan: String(dietPlan || '').trim(),
          estimatedDailyRate: rate,
          admissionVisitId: admissionVisitId || null,
          dischargeVisitId: null,
          billingMode: null,
          treatments: [],
          vitalsLog: [{
            time: nowT,
            temp: '',
            hr: '',
            rr: '',
            weight: pet.weight ? String(pet.weight).replace('.', ',') : '',
            note: 'Ingreso registrado en jaula ' + cage.code + (admissionVisitId ? ' desde Consulta ' + admissionVisitId : '') + '.',
            by: getActiveUserStaff().name,
          }],
        };
        cage.status = 'Ocupada';
        state.hospitalStays = state.hospitalStays || [];
        state.hospitalStays.unshift(created);
        saveState(state);
        return created;
      }

      function dischargeHospitalStay(stay, opts = {}) {
        if (!stay || isHospitalStayClosed(stay.status)) throw new Error('Esta estancia ya está cerrada.');
        const dischargeType = HOSPITAL_CLOSED_STATUSES.includes(opts.dischargeType) ? opts.dischargeType : 'Alta médica';
        const isVoid = dischargeType === 'Anulada';
        const days = isVoid ? 0 : Math.max(0, Number(opts.days ?? estimateHospitalStayDays(stay)) || 0);
        const dailyRate = Math.max(0, Number(opts.dailyRate ?? stay.estimatedDailyRate ?? 58) || 0);
        const targetMode = isVoid ? 'no_visit' : (opts.targetMode || 'new_visit');
        const appendSummary = opts.appendSummary !== false;
        const note = String(opts.note || '').trim();
        const nowT = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        const pet = getPetById(stay.petId);
        const cage = (state.hospitalCages || []).find(c => c.id === stay.cageId) || null;

        let targetVisit = null;
        const draftsApi = economicDrafts(state);

        if (targetMode === 'existing_visit') {
          targetVisit = (state.visits || []).find(v => v.id === opts.targetVisitId);
          if (!targetVisit) throw new Error('No se encontró la consulta seleccionada.');
          if (draftsApi.locked(targetVisit)) throw new Error('La consulta seleccionada ya está facturada o bloqueada.');
        }

        stay.status = dischargeType;
        const todayShort = getTodayEsShort();
        stay.dischargedAt = todayShort + ' · ' + nowT;
        stay.dischargeNote = note;
        stay.billedDays = days;
        if (cage) cage.status = isVoid ? 'Disponible' : 'Limpieza / Desinfección';

        if (isVoid || targetMode === 'no_visit') {
          stay.dischargeVisitId = null;
          stay.billingMode = isVoid ? 'void' : 'no_visit';
          saveState(state);
          return { stay, visit: null };
        }

        const doneTr = (stay.treatments || []).filter(t => t.done);
        const summaryLines = [
          '[' + dischargeType + ' · ' + stay.id + ' · Jaula ' + (cage ? cage.code : '—') + ']',
          'Motivo ingreso: ' + (stay.reason || '—'),
          stay.fluidRate ? 'Fluidoterapia: ' + stay.fluidRate : '',
          stay.dietPlan ? 'Dieta: ' + stay.dietPlan : '',
          'Pautas administradas: ' + doneTr.length + '/' + (stay.treatments || []).length + (doneTr.length ? ' (' + doneTr.map(t => t.label).join(', ') + ')' : ''),
          note ? 'Observaciones de baja: ' + note : '',
        ].filter(Boolean).join('\\n');

        const latestVitals = (stay.vitalsLog && stay.vitalsLog[0]) || null;

        if (targetMode === 'new_visit') {
          state.visits = state.visits || [];
          const dischargeVisitId = nextClinicalId('visits', 'V-HOSP-', 999);
          targetVisit = {
            id: dischargeVisitId,
            petId: stay.petId,
            clientId: stay.clientId,
            payerClientId: stay.clientId,
            date: todayShort,
            time: nowT,
            vet: stay.vet,
            type: 'Hospitalización',
            reason: dischargeType + ' (' + stay.id + ') · ' + stay.reason,
            status: 'En consulta',
            billingStatus: 'Borrador',
            invoiceId: null,
            weight: latestVitals?.weight || (pet?.weight ? String(pet.weight).replace('.', ',') : ''),
            temp: latestVitals?.temp || '',
            hr: latestVitals?.hr || '',
            rr: latestVitals?.rr || '',
            trc: '',
            mucosa: '',
            anamnesis: 'Estancia hospitalaria ' + stay.id + ' en jaula ' + (cage ? cage.code : '—') + ' (ingreso ' + stay.admittedAt + ').' + (stay.fluidRate ? ' Fluidoterapia: ' + stay.fluidRate + '.' : ''),
            exam: latestVitals?.note || '',
            diagnosis: stay.reason || '',
            clinicMed: doneTr.map(t => t.label).join(', '),
            nextReview: '',
            rxText: summaryLines,
            prescriptions: [],
            tests: [],
            concepts: [],
            total: 0,
            followupId: null,
          };
          state.visits.unshift(targetVisit);
        } else if (targetVisit) {
          if (appendSummary) {
            targetVisit.rxText = targetVisit.rxText ? (targetVisit.rxText.trim() + '\\n\\n' + summaryLines) : summaryLines;
            if (!targetVisit.anamnesis) {
              targetVisit.anamnesis = 'Estancia hospitalaria ' + stay.id + ' en jaula ' + (cage ? cage.code : '—') + ' (ingreso ' + stay.admittedAt + ').';
            }
          }
          if (!targetVisit.weight && latestVitals?.weight) targetVisit.weight = latestVitals.weight;
          if (!targetVisit.temp && latestVitals?.temp) targetVisit.temp = latestVitals.temp;
          if (!targetVisit.hr && latestVitals?.hr) targetVisit.hr = latestVitals.hr;
          if (!targetVisit.rr && latestVitals?.rr) targetVisit.rr = latestVitals.rr;
        }

        stay.dischargeVisitId = targetVisit.id;
        stay.billingMode = days > 0 ? 'visit' : 'included';

        if (days > 0) {
          targetVisit.concepts = targetVisit.concepts || [];
          const hospSrv = getActiveServices('Hospitalización')[0];
          const hospTp = resolveClientItemPrice(targetVisit.payerClientId || stay.clientId, {
            kind: 'service',
            itemId: hospSrv ? hospSrv.id : 'srv17',
            area: 'vet',
            catalogPvp: hospSrv ? Number(hospSrv.pvp || 58) : 58,
          });
          const hospConcept = {
            id: 'con-hosp-' + stay.id + '-' + Date.now(),
            kind: 'Servicio',
            name: 'Estancia hospitalización · ' + stay.id + (cage ? ' (' + cage.code + ')' : ''),
            qty: days,
            unitPrice: dailyRate,
            iva: 21,
            hospitalStayId: stay.id,
          };
          if (hospTp.applied && Math.abs(dailyRate - hospTp.price) < 0.005) {
            hospConcept.tariffId = hospTp.tariffId;
            hospConcept.tariffName = hospTp.tariffName;
            hospConcept.catalogPvp = hospTp.catalogPvp;
          }
          targetVisit.concepts.push(hospConcept);
          draftsApi.sync(targetVisit);
        }

        saveState(state);
        return { stay, visit: targetVisit };
      }

      function formatIsoDateEs(iso) {
        if (!iso || !/^\\d{4}-\\d{2}-\\d{2}$/.test(iso)) return '';
        const [y, m, d] = iso.split('-');
        return d + '/' + m + '/' + y;
      }

      function formatClientAddress(c) {
        if (!c) return '';
        const cpCity = [c.postalCode, c.city].filter(Boolean).join(' ');
        const prov = (c.province && c.province.trim().toLowerCase() !== (c.city || '').trim().toLowerCase()) ? c.province.trim() : '';
        return [c.address, cpCity, prov, c.country].map(v => (v || '').trim()).filter(Boolean).join(', ');
      }

      function validateSpanishTaxId(raw) {
        const cleaned = String(raw || '').toUpperCase().replace(/[\\s\\-./]/g, '');
        if (!cleaned) return { valid: false, kind: null, normalized: '', message: 'Introduce un DNI, NIF, NIE o CIF.' };
        const letters = 'TRWAGMYFPDXBNJZSQVHLCKE';
        if (/^[0-9]{8}[A-Z]$/.test(cleaned)) {
          const expected = letters[Number(cleaned.slice(0, 8)) % 23];
          return cleaned[8] === expected
            ? { valid: true, kind: 'DNI / NIF', normalized: cleaned, message: '' }
            : { valid: false, kind: 'DNI / NIF', normalized: cleaned, message: 'Letra de control incorrecta para este DNI/NIF (esperada: ' + expected + ').' };
        }
        if (/^[XYZ][0-9]{7}[A-Z]$/.test(cleaned)) {
          const prefixMap = { X: '0', Y: '1', Z: '2' };
          const num = Number(prefixMap[cleaned[0]] + cleaned.slice(1, 8));
          const expected = letters[num % 23];
          return cleaned[8] === expected
            ? { valid: true, kind: 'NIE', normalized: cleaned, message: '' }
            : { valid: false, kind: 'NIE', normalized: cleaned, message: 'Letra de control incorrecta para este NIE (esperada: ' + expected + ').' };
        }
        if (/^[ABCDEFGHJNPQRSUVW][0-9]{7}[0-9A-J]$/.test(cleaned)) {
          const first = cleaned[0];
          const digits = cleaned.slice(1, 8);
          const ctrl = cleaned[8];
          let sumEven = 0, sumOdd = 0;
          for (let i = 0; i < 7; i++) {
            const d = Number(digits[i]);
            if (i % 2 === 1) sumEven += d;
            else { const x = d * 2; sumOdd += Math.floor(x / 10) + (x % 10); }
          }
          const unit = (10 - ((sumEven + sumOdd) % 10)) % 10;
          const expectedDigit = String(unit);
          const expectedLetter = 'JABCDEFGHI'[unit];
          const letterOnly = 'NPQRSW'.includes(first);
          const digitOnly = 'ABEH'.includes(first);
          const ok = letterOnly ? ctrl === expectedLetter : (digitOnly ? ctrl === expectedDigit : (ctrl === expectedDigit || ctrl === expectedLetter));
          return ok
            ? { valid: true, kind: 'CIF', normalized: cleaned, message: '' }
            : { valid: false, kind: 'CIF', normalized: cleaned, message: 'Dígito o letra de control incorrecto para este CIF.' };
        }
        return { valid: false, kind: null, normalized: cleaned, message: 'Formato no válido de DNI/NIF, NIE o CIF. Si es extranjero, marca la casilla inferior.' };
      }

      function getPetById(id) {
        return state.pets.find(p => p.id === id) || null;
      }

      function getStaffInitials(name) {
        const cleaned = String(name || '')
          .replace(/^(Dra?\\.|Dña\\.|D\\.)\\s+/i, '')
          .replace(/\\([^)]*\\)/g, '')
          .trim();
        const parts = cleaned.split(/\\s+/).filter(Boolean);
        if (!parts.length) return 'VR';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }

      function getActiveStaff() {
        const all = Array.isArray(state.staff) ? state.staff : [];
        const act = all.filter(s => s.active !== false);
        return act.length ? act : all;
      }

      function getClinicalStaff() {
        const act = getActiveStaff();
        const clin = act.filter(s => s.agendaEnabled !== false);
        return clin.length ? clin : act;
      }

      function getVeterinarianStaff() {
        const act = getActiveStaff();
        const vets = act.filter(s => s.category === 'Veterinario');
        return vets.length ? vets : getClinicalStaff();
      }

      function getGroomingStaff() {
        const act = getActiveStaff();
        const groomers = act.filter(s => /peluquer/i.test(String(s.category || '') + ' ' + String(s.role || '')));
        const others = act.filter(s => !groomers.includes(s));
        return [...groomers, ...others];
      }

      function getActiveUserStaff() {
        const sessId = (state.authSession && state.authSession.loggedIn && state.authSession.accountId)
          ? state.authSession.accountId
          : (state.clinic && state.clinic.activeUser ? state.clinic.activeUser.staffId : null);
        if (sessId === AUTH_PRINCIPAL_ID) {
          const nm = (state.principalAccount && state.principalAccount.name) || 'administrador';
          return { id: AUTH_PRINCIPAL_ID, isPrincipal: true, name: nm, category: 'Administrador principal', role: 'Administrador principal', collegiateNumber: '', room: '', active: true };
        }
        const all = Array.isArray(state.staff) ? state.staff : [];
        if (sessId) {
          const byId = all.find(s => s.id === sessId);
          if (byId) return byId;
        }
        const au = state.clinic && state.clinic.activeUser ? state.clinic.activeUser : null;
        if (au && au.name) {
          const byName = all.find(s => s.name === au.name);
          if (byName) return byName;
        }
        const firstActive = getActiveStaff()[0] || all[0];
        if (firstActive) return firstActive;
        return { id: 'vet1', name: (au && au.name) || 'Dra. Marta Gómez', category: 'Veterinario', role: 'Veterinaria', collegiateNumber: '', room: 'Consulta 1', active: true };
      }

      function getStaffByName(name) {
        return (state.staff || []).find(s => s.name === name) || null;
      }

      function getServiceTypesCatalog() {
        return Array.isArray(state.serviceTypes) && state.serviceTypes.length
          ? state.serviceTypes
          : SEED_DATA.serviceTypes;
      }

      function isActivityEnabled(actId) {
        const acts = Array.isArray(state.clinic?.economicActivities) ? state.clinic.economicActivities : [];
        const found = acts.find(a => a.id === actId);
        if (!found) return actId === 'vet';
        return found.enabled !== false;
      }

      function isSeparateSeriesMode() {
        return !!state.clinic?.separateSeriesByActivity;
      }

      function getServiceTypeActivityId(typeName) {
        const t = getServiceTypesCatalog().find(x => x.name === typeName);
        if (t && ['vet', 'grooming'].includes(t.activityId)) return t.activityId;
        return /peluquer/i.test(String(typeName || '')) ? 'grooming' : 'vet';
      }

      function getServiceActivityId(srv) {
        return getServiceTypeActivityId(srv?.type);
      }

      function getProductActivityId(prod) {
        return prod?.category === 'Material clínico' ? 'vet' : 'shop';
      }

      function getActivityBadgeMeta(actId) {
        if (actId === 'shop') return { id: 'shop', label: 'Tienda', fullLabel: 'Tienda de mascotas', icon: 'shopping_bag', cls: 'bg-status-confirmed-bg text-status-confirmed-fg' };
        if (actId === 'grooming') return { id: 'grooming', label: 'Peluquería', fullLabel: 'Peluquería de mascotas', icon: 'content_cut', cls: 'bg-status-scheduled-bg text-status-scheduled-fg' };
        return { id: 'vet', label: 'Veterinaria', fullLabel: 'Veterinaria', icon: 'stethoscope', cls: 'bg-light-secondary-container text-light-on-secondary-container' };
      }

      function getActiveServices(typeFilter) {
        const all = Array.isArray(state.services) ? state.services : [];
        return all.filter(s => s.active !== false && (!typeFilter || s.type === typeFilter));
      }

      function getServiceById(id) {
        return (state.services || []).find(s => s.id === id) || null;
      }

      function getSupplierTypesCatalog() {
        return Array.isArray(state.supplierTypes) && state.supplierTypes.length
          ? state.supplierTypes
          : SEED_DATA.supplierTypes;
      }

      function getSupplierTags(s) {
        if (!s) return [];
        if (Array.isArray(s.types) && s.types.length) return s.types.filter(Boolean);
        if (s.type) return [s.type];
        return [];
      }

      function getActiveSuppliers(typeFilter) {
        const all = Array.isArray(state.suppliers) ? state.suppliers : [];
        return all.filter(s => s.active !== false && (!typeFilter || getSupplierTags(s).includes(typeFilter)));
      }

      function getSupplierById(id) {
        if (!id) return null;
        return (state.suppliers || []).find(s => s.id === id) || null;
      }

      function getRoomTypesCatalog() {
        return Array.isArray(state.roomTypes) && state.roomTypes.length
          ? state.roomTypes
          : SEED_DATA.roomTypes;
      }

      function getActiveRooms() {
        const all = Array.isArray(state.rooms) && state.rooms.length ? state.rooms : SEED_DATA.rooms;
        const act = all.filter(r => r.active !== false);
        return act.length ? act : all;
      }

      function getBookableRooms() {
        const act = getActiveRooms();
        const bookable = act.filter(r => r.bookableInAgenda !== false);
        return bookable.length ? bookable : act;
      }

      function buildRoomOptionsHtml(list, selectedValue, opts) {
        const cfg = opts || {};
        const rows = Array.isArray(list) ? list : [];
        const out = [];
        if (cfg.includeEmpty) {
          out.push('<option value="">' + escHtml(cfg.emptyLabel !== undefined ? cfg.emptyLabel : '—') + '</option>');
        }
        rows.forEach(r => {
          const sel = selectedValue && r.name === selectedValue ? ' selected' : '';
          out.push(\`<option value="\${escHtml(r.name)}"\${sel}>\${escHtml(r.name)}</option>\`);
        });
        if (selectedValue && selectedValue !== 'Sin asignar' && !rows.some(r => r.name === selectedValue)) {
          const hist = (state.rooms || []).find(r => r.name === selectedValue);
          const label = hist ? (hist.name + (hist.active === false ? ' (inactiva)' : '')) : selectedValue;
          out.push(\`<option value="\${escHtml(selectedValue)}" selected>\${escHtml(label)}</option>\`);
        }
        return out.join('');
      }

      function buildSupplierOptionsHtml(selectedId, opts) {
        const cfg = opts || {};
        const emptyLabel = cfg.emptyLabel !== undefined ? cfg.emptyLabel : '— Sin proveedor asignado';
        const rows = getActiveSuppliers(cfg.typeFilter);
        const out = ['<option value="">' + escHtml(emptyLabel) + '</option>'];
        rows.forEach(s => {
          const sel = selectedId && s.id === selectedId ? ' selected' : '';
          out.push(\`<option value="\${escHtml(s.id)}"\${sel}>\${escHtml(s.name)} (\${escHtml(s.cif || '—')})</option>\`);
        });
        if (selectedId && !rows.some(s => s.id === selectedId)) {
          const hist = getSupplierById(selectedId);
          if (hist) {
            out.push(\`<option value="\${escHtml(hist.id)}" selected>\${escHtml(hist.name)} (inactivo)</option>\`);
          }
        }
        return out.join('');
      }

      function buildStaffOptionsHtml(list, selectedValue, opts) {
        const cfg = opts || {};
        const valField = cfg.valueField || 'name';
        const showRole = Boolean(cfg.showRole);
        const preserveMissing = cfg.preserveMissing !== false;
        const includeEmpty = Boolean(cfg.includeEmpty);
        const emptyLabel = cfg.emptyLabel !== undefined ? cfg.emptyLabel : '— Seleccionar profesional —';
        const rows = Array.isArray(list) ? list : [];
        const html = [];
        if (includeEmpty) {
          html.push(\`<option value=""\${!selectedValue ? ' selected' : ''}>\${escHtml(emptyLabel)}</option>\`);
        }
        rows.forEach(s => {
          const v = String(s[valField] ?? '');
          const label = showRole && s.role ? (s.name + ' · ' + s.role) : s.name;
          const sel = selectedValue && v === String(selectedValue) ? ' selected' : '';
          html.push(\`<option value="\${escHtml(v)}"\${sel}>\${escHtml(label)}</option>\`);
        });
        if (preserveMissing && selectedValue && !rows.some(s => String(s[valField] ?? '') === String(selectedValue))) {
          const hist = (state.staff || []).find(s => String(s[valField] ?? '') === String(selectedValue));
          const label = hist ? (hist.name + (hist.active === false ? ' (baja)' : '')) : String(selectedValue);
          html.splice(includeEmpty ? 1 : 0, 0, \`<option value="\${escHtml(String(selectedValue))}" selected>\${escHtml(label)}</option>\`);
        }
        return html.join('');
      }

      function syncHeaderActiveUser() {
        const acc = getActiveSessionAccount();
        if (state.clinic) {
          state.clinic.activeUser = {
            staffId: acc.id,
            initials: acc.initials,
            name: acc.name,
            role: acc.isPrincipal ? 'Administrador principal' : [acc.role, acc.room].filter(Boolean).join(' · '),
          };
        }
        const elInit = document.getElementById('header-user-initials');
        const elName = document.getElementById('header-user-name');
        const elClinic = document.getElementById('header-clinic-name');
        const elFull = document.getElementById('header-account-full-name');
        const elLevel = document.getElementById('header-account-level');
        const elEmail = document.getElementById('header-account-email');
        if (elInit) elInit.textContent = acc.initials;
        if (elName) elName.textContent = acc.name;
        if (elClinic && state.clinic && state.clinic.name) elClinic.textContent = state.clinic.name;
        if (elFull) elFull.textContent = acc.name;
        if (elLevel) {
          elLevel.textContent = acc.level || 'Sin nivel';
          const meta = AUTH_LEVEL_META[acc.level];
          elLevel.className = 'px-1.5 py-0.5 rounded-sm text-[11px] font-medium shrink-0 ' + (meta ? meta.badgeCls : 'bg-slate-100 text-slate-700');
        }
        if (elEmail) elEmail.textContent = acc.isPrincipal ? 'Cuenta permanente del sistema' : (acc.email || acc.role || '—');
        const brandLink = document.querySelector('#app-sidebar .brand-wrap a');
        if (brandLink) brandLink.setAttribute('href', getHomeHrefForAccount(acc.id));
      }
      window.syncHeaderActiveUser = syncHeaderActiveUser;

      const DISCOUNT_REASONS = [
        'Cortesía comercial / fidelización',
        'Convenio protectora / asociación',
        'Descuento pack / varias mascotas',
        'Ajuste revisión / seguimiento',
        'Incidencia en servicio',
        'Personal de clínica / familiar',
      ];

      function clampDiscountPct(val) {
        const n = Number(val);
        if (!Number.isFinite(n) || n <= 0) return 0;
        if (n >= 100) return 100;
        return Math.round(n * 10000) / 10000;
      }

      function fmtDiscountPct(pct) {
        const n = clampDiscountPct(pct);
        if (n <= 0) return '0%';
        if (n >= 100) return '100%';
        const r2 = Math.round(n * 100) / 100;
        if (Math.abs(r2 - Math.round(r2)) < 1e-6) return Math.round(r2) + '%';
        return r2.toFixed(2).replace(/0$/, '').replace('.', ',') + '%';
      }

      function discountIconSvg(cls) {
        const c = cls || 'w-[17px] h-[17px]';
        return '<svg class="' + c + '" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
          + '<circle cx="4.8" cy="6.2" r="1.45"/>'
          + '<circle cx="10.2" cy="13.8" r="1.45"/>'
          + '<path d="M10.5 5.2L4.5 14.8"/>'
          + '<path d="M16 4.8v10.4m0 0-2.4-2.5m2.4 2.5 2.4-2.5"/>'
          + '</svg>';
      }

      function fmtTaxRate(rate) {
        const n = Math.round((Number(rate) || 0) * 100) / 100;
        if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
        return n.toFixed(2).replace(/0$/, '').replace('.', ',');
      }

      function parseIrpfPctFromText(txt) {
        if (typeof txt === 'number' && Number.isFinite(txt)) return Math.max(0, Math.round(txt * 100) / 100);
        const s = String(txt || '').trim();
        if (!s || /no aplica/i.test(s)) return 0;
        const m = s.match(/(\\d+(?:[.,]\\d+)?)\\s*%/);
        return m ? Math.max(0, Math.round(parseFloat(m[1].replace(',', '.')) * 100) / 100) : 0;
      }

      function isClinicCompany(st) {
        const target = st || (typeof state !== 'undefined' ? state : null);
        return /Sociedad mercantil|Impuesto sobre Sociedades/i.test(String(target?.clinic?.legalForm || ''));
      }

      function ensureTaxConfig(st) {
        if (!st || typeof st !== 'object') return false;
        let dirty = false;
        if (!st.taxConfig || typeof st.taxConfig !== 'object') {
          st.taxConfig = clone(SEED_DATA.taxConfig);
          dirty = true;
        }
        if (!Array.isArray(st.taxConfig.ivaRates) || !st.taxConfig.ivaRates.length) {
          st.taxConfig.ivaRates = clone(SEED_DATA.taxConfig.ivaRates);
          dirty = true;
        }
        if (!Array.isArray(st.taxConfig.reRates) || !st.taxConfig.reRates.length) {
          st.taxConfig.reRates = clone(SEED_DATA.taxConfig.reRates);
          dirty = true;
        }
        if (!Array.isArray(st.taxConfig.irpfRates) || !st.taxConfig.irpfRates.length) {
          st.taxConfig.irpfRates = clone(SEED_DATA.taxConfig.irpfRates);
          dirty = true;
        }
        // Sincronizar irpfTaxId e irpfRate en economicActivities
        const acts = st.clinic?.economicActivities;
        if (Array.isArray(acts)) {
          const isComp = isClinicCompany(st);
          acts.forEach(a => {
            if (!a) return;
            if (a.irpfRate === undefined || a.irpfTaxId === undefined) {
              const rate = isComp ? 0 : parseIrpfPctFromText(a.irpfWithholding);
              const match = st.taxConfig.irpfRates.find(r => Number(r.rate) === rate && (r.scope === 'sales' || r.scope === 'both'))
                || st.taxConfig.irpfRates.find(r => Number(r.rate) === rate);
              a.irpfRate = rate;
              a.irpfTaxId = match ? match.id : (rate === 0 ? 'irpf-0' : '');
              dirty = true;
            }
          });
        }
        // Migración única de facturas semilla emitidas a entidad con IRPF
        if (!st._taxConfigV1Migrated) {
          const isComp = isClinicCompany(st);
          const cliMap = new Map((st.clients || []).map(c => [c.id, c]));
          (st.invoices || []).forEach(inv => {
            if (!inv || inv.isDraft || inv.irpfFrozen) return;
            if (inv.id === 'F-2026-1038' || inv.id === 'F-2026-1036') {
              const payer = cliMap.get(inv.payerClientId);
              if (!isComp && payer?.applyIrpf) {
                inv.activityId = inv.activityId || 'vet';
                inv.irpfRate = 15;
                inv.irpfTaxId = 'irpf-prof-15';
                inv.irpfTaxName = 'Profesional general';
                inv.irpfFrozen = true;
                dirty = true;
              }
            }
          });
          st._taxConfigV1Migrated = true;
          dirty = true;
        }
        // Desactivar por defecto retenciones IRPF ajenas a clínicas veterinarias (agrícolas/ganaderas y módulos) si no están en uso
        if (!st._taxConfigIrpfClinicsV1Migrated) {
          const unusedIds = ['irpf-agr-2', 'irpf-mod-1'];
          unusedIds.forEach(taxId => {
            const item = st.taxConfig.irpfRates.find(r => r && r.id === taxId);
            if (!item || item.active === false) return;
            const rate = Number(item.rate);
            const inUse = (st.expenses || []).some(e => e && Math.abs(Number(e.retRate || 0) - rate) < 1e-6)
              || (st.suppliers || []).some(s => s && s.hasIrpf && Math.abs(Number(s.irpfRate || 0) - rate) < 1e-6)
              || (st.invoices || []).some(i => i && i.irpfTaxId === taxId)
              || (st.clinic?.economicActivities || []).some(a => a && a.irpfTaxId === taxId);
            if (!inUse) {
              item.active = false;
              const seedItem = SEED_DATA.taxConfig.irpfRates.find(r => r.id === taxId);
              if (seedItem && seedItem.notes) item.notes = seedItem.notes;
              dirty = true;
            }
          });
          st._taxConfigIrpfClinicsV1Migrated = true;
          dirty = true;
        }
        return dirty;
      }

      function getTaxConfig(st) {
        const target = st || (typeof state !== 'undefined' ? state : null);
        if (target && (!target.taxConfig || !Array.isArray(target.taxConfig.ivaRates))) {
          ensureTaxConfig(target);
        }
        return (target && target.taxConfig) || SEED_DATA.taxConfig;
      }

      function getIvaRates({ scope = 'both', activeOnly = true, includeRate = null, st = null } = {}) {
        const cfg = getTaxConfig(st);
        const all = Array.isArray(cfg.ivaRates) ? cfg.ivaRates : SEED_DATA.taxConfig.ivaRates;
        const matchScope = r => scope === 'both' || r.scope === 'both' || r.scope === scope;
        const list = all.filter(r => (!activeOnly || r.active !== false) && matchScope(r)).map(r => ({ ...r }));
        if (includeRate !== null && includeRate !== undefined && includeRate !== '') {
          const num = Math.round(Number(includeRate) * 100) / 100;
          if (Number.isFinite(num) && !list.some(r => Math.abs(Number(r.rate) - num) < 1e-6)) {
            const existing = all.find(r => Math.abs(Number(r.rate) - num) < 1e-6);
            list.push(existing
              ? { ...existing, _historical: true }
              : { id: 'iva-hist-' + num, code: 'IVA' + num, name: 'Tipo histórico (' + fmtTaxRate(num) + ' %)', rate: num, active: false, _historical: true });
          }
        }
        return list.sort((a, b) => Number(b.rate) - Number(a.rate));
      }

      function getReRates({ activeOnly = true, includeRate = null, st = null } = {}) {
        const cfg = getTaxConfig(st);
        const all = Array.isArray(cfg.reRates) ? cfg.reRates : SEED_DATA.taxConfig.reRates;
        const list = all.filter(r => !activeOnly || r.active !== false).map(r => ({ ...r }));
        if (includeRate !== null && includeRate !== undefined && includeRate !== '') {
          const num = Math.round(Number(includeRate) * 100) / 100;
          if (Number.isFinite(num) && !list.some(r => Math.abs(Number(r.rate) - num) < 1e-6)) {
            const existing = all.find(r => Math.abs(Number(r.rate) - num) < 1e-6);
            list.push(existing
              ? { ...existing, _historical: true }
              : { id: 're-hist-' + num, code: 'RE' + num, name: 'RE histórico (' + fmtTaxRate(num) + ' %)', rate: num, active: false, _historical: true });
          }
        }
        return list.sort((a, b) => Number(b.rate) - Number(a.rate));
      }

      function getReForIvaRate(ivaRate, st = null) {
        const num = Math.round((Number(ivaRate) || 0) * 100) / 100;
        if (num <= 0) return 0;
        const cfg = getTaxConfig(st);
        const ivaList = Array.isArray(cfg.ivaRates) ? cfg.ivaRates : SEED_DATA.taxConfig.ivaRates;
        const reList = (Array.isArray(cfg.reRates) ? cfg.reRates : SEED_DATA.taxConfig.reRates).filter(r => r.active !== false);
        const ivaMatch = ivaList.find(v => Math.abs(Number(v.rate) - num) < 1e-6);
        if (ivaMatch) {
          const byId = reList.find(r => r.linkedIvaId === ivaMatch.id);
          if (byId) return Number(byId.rate) || 0;
        }
        const byRate = reList.find(r => r.linkedIvaRate !== null && r.linkedIvaRate !== undefined && Math.abs(Number(r.linkedIvaRate) - num) < 1e-6);
        if (byRate) return Number(byRate.rate) || 0;
        return 0;
      }

      function getIrpfRates({ scope = 'both', activeOnly = true, includeRate = null, includeId = null, includeZero = true, st = null } = {}) {
        const cfg = getTaxConfig(st);
        const all = Array.isArray(cfg.irpfRates) ? cfg.irpfRates : SEED_DATA.taxConfig.irpfRates;
        const matchScope = r => scope === 'both' || r.scope === 'both' || r.scope === scope;
        const list = all.filter(r => (!activeOnly || r.active !== false) && matchScope(r) && (includeZero || Number(r.rate) > 0)).map(r => ({ ...r }));
        if (includeId) {
          const byId = all.find(r => r.id === includeId);
          if (byId && !list.some(r => r.id === byId.id)) list.push({ ...byId, _historical: true });
        }
        if (includeRate !== null && includeRate !== undefined && includeRate !== '') {
          const num = Math.round(Number(includeRate) * 100) / 100;
          if (Number.isFinite(num) && (includeZero || num > 0) && !list.some(r => Math.abs(Number(r.rate) - num) < 1e-6)) {
            const existing = all.find(r => Math.abs(Number(r.rate) - num) < 1e-6);
            list.push(existing
              ? { ...existing, _historical: true }
              : { id: 'irpf-hist-' + num, code: 'IRPF' + num, name: 'Retención ' + fmtTaxRate(num) + ' %', rate: num, scope: 'both', active: false, _historical: true });
          }
        }
        return list.sort((a, b) => Number(b.rate) - Number(a.rate));
      }

      function renderIvaOptionsHtml(selectedRate = 21, { scope = 'both', short = false, st = null } = {}) {
        const selNum = Number.isFinite(Number(selectedRate)) ? Math.round(Number(selectedRate) * 100) / 100 : 21;
        const rates = getIvaRates({ scope, activeOnly: true, includeRate: selNum, st });
        return rates.map(r => {
          const isSel = Math.abs(Number(r.rate) - selNum) < 1e-6;
          const pctStr = fmtTaxRate(r.rate) + (short ? '%' : ' %');
          const inactiveTag = (r.active === false || r._historical) ? ' (Inactivo)' : '';
          const label = short ? (pctStr + inactiveTag) : (pctStr + ' · ' + r.name + inactiveTag);
          return '<option value="' + escHtml(String(r.rate)) + '"' + (isSel ? ' selected' : '') + '>' + escHtml(label) + '</option>';
        }).join('');
      }

      function renderIrpfOptionsHtml(selectedVal = 0, { scope = 'both', valueMode = 'rate', includeZero = true, short = false, st = null } = {}) {
        const isId = valueMode === 'id';
        const selRate = isId ? null : (Number.isFinite(Number(selectedVal)) ? Math.round(Number(selectedVal) * 100) / 100 : 0);
        const selId = isId ? String(selectedVal || '') : null;
        const rates = getIrpfRates({ scope, activeOnly: true, includeRate: selRate, includeId: selId, includeZero, st });
        return rates.map(r => {
          const isSel = isId ? (r.id === selId) : (Math.abs(Number(r.rate) - selRate) < 1e-6);
          const pctStr = fmtTaxRate(r.rate) + ' %';
          const inactiveTag = (r.active === false || r._historical) ? ' (Inactivo)' : '';
          const label = short ? (pctStr + inactiveTag) : (Number(r.rate) === 0 ? (r.name + inactiveTag) : (pctStr + ' · ' + r.name + inactiveTag));
          const val = isId ? r.id : String(r.rate);
          return '<option value="' + escHtml(val) + '"' + (isSel ? ' selected' : '') + '>' + escHtml(label) + '</option>';
        }).join('');
      }

      function getActivityIrpfConfig(activityId = 'vet', st = null) {
        const target = st || (typeof state !== 'undefined' ? state : null);
        if (isClinicCompany(target)) return { rate: 0, taxId: 'irpf-0', taxName: 'Sin retención (0 %)' };
        const acts = target?.clinic?.economicActivities || SEED_DATA.clinic.economicActivities || [];
        const act = acts.find(a => a.id === activityId);
        if (!act) return { rate: 0, taxId: 'irpf-0', taxName: 'Sin retención (0 %)' };
        const cfg = getTaxConfig(target);
        const allIrpf = Array.isArray(cfg.irpfRates) ? cfg.irpfRates : SEED_DATA.taxConfig.irpfRates;
        let rate = act.irpfRate !== undefined ? Number(act.irpfRate) : parseIrpfPctFromText(act.irpfWithholding);
        let taxObj = act.irpfTaxId ? allIrpf.find(r => r.id === act.irpfTaxId) : null;
        if (taxObj && act.irpfRate === undefined) rate = Number(taxObj.rate) || 0;
        if (!taxObj) taxObj = allIrpf.find(r => Math.abs(Number(r.rate) - rate) < 1e-6) || null;
        rate = Number.isFinite(rate) && rate > 0 ? Math.round(rate * 100) / 100 : 0;
        return {
          rate,
          taxId: taxObj?.id || act.irpfTaxId || (rate === 0 ? 'irpf-0' : ''),
          taxName: taxObj?.name || (rate > 0 ? ('IRPF ' + fmtTaxRate(rate) + ' %') : 'Sin retención (0 %)'),
        };
      }

      function getActivityIrpfRate(activityId = 'vet', st = null) {
        return getActivityIrpfConfig(activityId, st).rate;
      }

      function getItemActivityId(item, fallbackActId = 'vet', st = null) {
        if (!item) return fallbackActId || 'vet';
        if (['vet', 'shop', 'grooming'].includes(item.activityId)) return item.activityId;
        if (item.saleId) return 'shop';
        if (item.groomingId) return 'grooming';
        if (item.visitId) return 'vet';
        const target = st || (typeof state !== 'undefined' ? state : null);
        if (item.kind === 'Producto' || item.prodId) {
          const prod = item.prodId ? (target?.products || []).find(p => p.id === item.prodId) : null;
          return prod && /material cl[ií]nico/i.test(String(prod.category || '')) ? 'vet' : 'shop';
        }
        if (item.serviceId) {
          const srv = (target?.services || []).find(s => s.id === item.serviceId);
          if (srv) {
            const stype = (target?.serviceTypes || []).find(t => t.name === srv.type);
            if (stype?.activityId === 'grooming' || /peluquer/i.test(String(srv.type || ''))) return 'grooming';
            return 'vet';
          }
        }
        return fallbackActId || 'vet';
      }

      function resolveInvoiceIrpf(doc, st = null) {
        const empty = { applies: false, rate: 0, taxId: 'irpf-0', taxName: 'Sin retención (0 %)', reason: '', isSnapshot: false, isOverride: false, forceAllLines: false, subjectActivityIds: null };
        if (!doc || typeof doc !== 'object') return empty;
        const target = st || (typeof state !== 'undefined' ? state : null);

        // Opción directa para pruebas/previews sin documento completo
        if (doc._directIrpf && Number(doc.irpfRate) >= 0) {
          const r = Math.round(Number(doc.irpfRate) * 100) / 100;
          return { applies: r > 0, rate: r, taxId: doc.irpfTaxId || '', taxName: doc.irpfTaxName || ('IRPF ' + fmtTaxRate(r) + ' %'), reason: 'Previsualización', isSnapshot: false, isOverride: true, forceAllLines: true, subjectActivityIds: null };
        }

        // Factura emitida con instantánea congelada (VERI*FACTU / inmutabilidad histórica)
        if (!doc.isDraft && !doc.isQuote && (doc.irpfFrozen || doc.irpfRate !== undefined)) {
          const r = Math.max(0, Math.round((Number(doc.irpfRate) || 0) * 100) / 100);
          return {
            applies: r > 0,
            rate: r,
            taxId: doc.irpfTaxId || (r === 0 ? 'irpf-0' : ''),
            taxName: doc.irpfTaxName || (r > 0 ? ('IRPF ' + fmtTaxRate(r) + ' %') : 'Sin retención (0 %)'),
            reason: r > 0 ? 'Aplicado en emisión' : 'Sin retención en emisión',
            isSnapshot: true,
            isOverride: !!doc.irpfOverride,
            forceAllLines: !Array.isArray(doc.irpfSubjectActivities),
            subjectActivityIds: Array.isArray(doc.irpfSubjectActivities) ? doc.irpfSubjectActivities : null,
          };
        }

        // Factura simplificada o clínica Sociedad Mercantil nunca retienen IRPF
        if (doc.documentType === 'Simplificada') return { ...empty, reason: 'Factura simplificada' };
        if (isClinicCompany(target)) return { ...empty, reason: 'Sociedad mercantil (IS)' };

        // Ajuste manual explícito en borrador / presupuesto
        if (doc.irpfOverride && typeof doc.irpfOverride === 'object') {
          const r = Math.max(0, Math.round((Number(doc.irpfOverride.rate) || 0) * 100) / 100);
          const allIrpf = getTaxConfig(target).irpfRates || [];
          const match = (doc.irpfOverride.taxId && allIrpf.find(x => x.id === doc.irpfOverride.taxId))
            || allIrpf.find(x => Math.abs(Number(x.rate) - r) < 1e-6);
          return {
            applies: r > 0,
            rate: r,
            taxId: match?.id || doc.irpfOverride.taxId || (r === 0 ? 'irpf-0' : ''),
            taxName: match?.name || doc.irpfOverride.taxName || (r > 0 ? ('IRPF ' + fmtTaxRate(r) + ' %') : 'Sin retención'),
            reason: r > 0 ? 'Ajuste manual en documento' : 'Desactivado manualmente',
            isSnapshot: false,
            isOverride: true,
            forceAllLines: doc.irpfOverride.forceAllLines !== false,
            subjectActivityIds: Array.isArray(doc.irpfOverride.subjectActivityIds) ? doc.irpfOverride.subjectActivityIds : null,
          };
        }

        // Resolución automática: pagador con applyIrpf + actividad(es) con IRPF > 0
        const payerId = doc.payerClientId || doc.ownerClientId;
        const payer = (target?.clients || []).find(c => c.id === payerId) || null;
        if (!payer || !payer.applyIrpf) return { ...empty, reason: 'Cliente sin retención IRPF' };

        const docActId = doc.activityId || (doc.saleId ? 'shop' : (doc.groomingId ? 'grooming' : 'vet'));
        const separateSeries = !!target?.clinic?.separateSeriesByActivity;

        // Determinar actividades sujetas a retención
        const acts = target?.clinic?.economicActivities || SEED_DATA.clinic.economicActivities || [];
        const subjectActs = acts.filter(a => a && a.enabled !== false && getActivityIrpfRate(a.id, target) > 0);
        if (!subjectActs.length) return { ...empty, reason: 'Sin actividades con IRPF configurado' };

        if (separateSeries && !doc.isQuote) {
          const actCfg = getActivityIrpfConfig(docActId, target);
          if (actCfg.rate <= 0) return { ...empty, reason: 'Actividad sin retención IRPF' };
          return {
            applies: true,
            rate: actCfg.rate,
            taxId: actCfg.taxId,
            taxName: actCfg.taxName,
            reason: actCfg.taxName + ' · ' + (payer.type || 'Entidad'),
            isSnapshot: false,
            isOverride: false,
            forceAllLines: true,
            subjectActivityIds: [docActId],
          };
        }

        // Serie única o presupuestos mixtos: retener solo sobre las líneas cuya actividad tiene IRPF > 0
        const primaryCfg = getActivityIrpfConfig(docActId, target);
        const effCfg = primaryCfg.rate > 0 ? primaryCfg : getActivityIrpfConfig(subjectActs[0].id, target);
        return {
          applies: effCfg.rate > 0,
          rate: effCfg.rate,
          taxId: effCfg.taxId,
          taxName: effCfg.taxName,
          reason: effCfg.taxName + ' · ' + (payer.type || 'Entidad'),
          isSnapshot: false,
          isOverride: false,
          forceAllLines: false,
          subjectActivityIds: subjectActs.map(a => a.id),
        };
      }

      function snapshotInvoiceIrpf(doc, st = null) {
        if (!doc) return doc;
        const target = st || (typeof state !== 'undefined' ? state : null);
        const br = calcInvoiceBreakdown(doc.items || [], doc, target);
        doc.irpfRate = br.irpfAmount > 0 ? br.irpfRate : 0;
        doc.irpfTaxId = br.irpfAmount > 0 ? (br.irpfTaxId || '') : 'irpf-0';
        doc.irpfTaxName = br.irpfAmount > 0 ? (br.irpfTaxName || ('IRPF ' + fmtTaxRate(br.irpfRate) + ' %')) : 'Sin retención (0 %)';
        doc.irpfBase = br.irpfAmount > 0 ? Number(br.irpfBase.toFixed(2)) : 0;
        doc.irpfAmount = Number(br.irpfAmount.toFixed(2));
        if (br.irpfSubjectActivities && br.irpfSubjectActivities.length) {
          doc.irpfSubjectActivities = [...br.irpfSubjectActivities];
        } else {
          delete doc.irpfSubjectActivities;
        }
        doc.irpfFrozen = true;
        return doc;
      }

      function calcLinePricing(item) {
        const qty = Number(item?.qty) || 1;
        const unitPvp = Number(item?.unitPrice ?? item?.pvp ?? item?.total) || 0;
        const rawRate = Number(item?.iva);
        const iva = Number.isFinite(rawRate) && rawRate >= 0 ? Math.round(rawRate * 100) / 100 : 21;
        const factor = 1 + iva / 100;
        const discountPct = clampDiscountPct(item?.discountPct ?? item?.discount ?? 0);
        const unitBase = unitPvp / factor;
        const grossBase = qty * unitBase;
        const discountBase = grossBase * (discountPct / 100);
        const netBase = grossBase - discountBase;
        const ivaAmount = netBase * (iva / 100);
        const grossTotal = qty * unitPvp;
        const netTotal = netBase + ivaAmount;
        const discountTotal = grossTotal - netTotal;
        const netUnitPvp = qty > 0 ? netTotal / qty : 0;
        return {
          qty,
          iva,
          unitPvp,
          unitBase,
          grossBase,
          discountPct,
          discountBase,
          netBase,
          ivaAmount,
          grossTotal,
          discountTotal,
          netTotal,
          netUnitPvp,
          hasDiscount: discountPct > 0.00005,
          discountReason: String(item?.discountReason || '').trim(),
          discountMode: item?.discountMode === 'inverse' ? 'inverse' : 'direct',
        };
      }

      function calcInvoiceBreakdown(items, docOrIrpf = null, st = null) {
        const target = st || (typeof state !== 'undefined' ? state : null);
        let total = 0, grossTotal = 0, discountTotal = 0;
        let grossBase = 0, discountBase = 0;
        let totalBase = 0, totalIva = 0;
        const bucketMap = new Map();
        const irpfInfo = docOrIrpf ? resolveInvoiceIrpf(docOrIrpf, target) : null;
        const fallbackActId = docOrIrpf?.activityId || (docOrIrpf?.saleId ? 'shop' : (docOrIrpf?.groomingId ? 'grooming' : 'vet'));
        const subjectSet = irpfInfo?.subjectActivityIds ? new Set(irpfInfo.subjectActivityIds) : null;
        let irpfBase = 0;

        (items || []).forEach(it => {
          const p = calcLinePricing(it);
          grossTotal += p.grossTotal;
          discountTotal += p.discountTotal;
          total += p.netTotal;
          grossBase += p.grossBase;
          discountBase += p.discountBase;
          totalBase += p.netBase;
          totalIva += p.ivaAmount;
          const b = bucketMap.get(p.iva) || { rate: p.iva, base: 0, vat: 0 };
          b.base += p.netBase;
          b.vat += p.ivaAmount;
          bucketMap.set(p.iva, b);

          if (irpfInfo && irpfInfo.applies && irpfInfo.rate > 0) {
            if (irpfInfo.forceAllLines || !subjectSet) {
              irpfBase += p.netBase;
            } else {
              const lineAct = getItemActivityId(it, fallbackActId, target);
              if (subjectSet.has(lineAct)) irpfBase += p.netBase;
            }
          }
        });

        const vatBuckets = [...bucketMap.values()].sort((a, b) => a.rate - b.rate);
        const getB = r => bucketMap.get(r) || { base: 0, vat: 0 };
        const base0 = getB(0).base;
        const base4 = getB(4).base;
        const iva4 = getB(4).vat;
        const base10 = getB(10).base;
        const iva10 = getB(10).vat;
        const base21 = getB(21).base;
        const iva21 = getB(21).vat;

        const irpfRate = (irpfInfo && irpfInfo.applies && Math.abs(irpfBase) > 0.0005) ? irpfInfo.rate : 0;
        const irpfAmount = irpfRate > 0 ? Math.round(irpfBase * irpfRate) / 100 : 0;
        const payableTotal = Math.round((total - irpfAmount) * 100) / 100;

        return {
          total,
          grossTotal,
          discountTotal,
          grossBase,
          discountBase,
          base: totalBase,
          iva: totalIva,
          vatBuckets,
          base0, base4, iva4, base10, iva10, base21, iva21,
          irpfApplies: irpfRate > 0 && Math.abs(irpfAmount) > 0.0005,
          irpfRate,
          irpfBase: irpfRate > 0 ? irpfBase : 0,
          irpfAmount,
          irpfTaxId: irpfInfo?.taxId || 'irpf-0',
          irpfTaxName: irpfInfo?.taxName || '',
          irpfReason: irpfInfo?.reason || '',
          irpfIsOverride: !!irpfInfo?.isOverride,
          irpfIsSnapshot: !!irpfInfo?.isSnapshot,
          irpfSubjectActivities: irpfInfo?.subjectActivityIds || null,
          payableTotal,
        };
      }

      function renderVatBucketsRowsHtml(br, { compact = false } = {}) {
        const buckets = Array.isArray(br?.vatBuckets) ? br.vatBuckets : [];
        return buckets.filter(b => Math.abs(b.base) > 0.0005 || Math.abs(b.vat) > 0.0005).map(b => {
          const rStr = fmtTaxRate(b.rate);
          if (b.rate === 0) {
            return compact
              ? '<p>Base exenta (0%): <strong class="font-mono">' + fmtEuro(b.base) + '</strong></p>'
              : '<div class="flex justify-between"><span class="text-light-outline">Base exenta (0%)</span><span class="font-mono">' + fmtEuro(b.base) + '</span></div>';
          }
          return compact
            ? '<p>Base ' + rStr + '%: <strong class="font-mono">' + fmtEuro(b.base) + '</strong> · IVA ' + rStr + '%: <strong class="font-mono">' + fmtEuro(b.vat) + '</strong></p>'
            : '<div class="flex justify-between"><span class="text-light-outline">Base / IVA ' + rStr + '%</span><span class="font-mono">' + fmtEuro(b.base) + ' / ' + fmtEuro(b.vat) + '</span></div>';
        }).join('');
      }

      function renderIrpfRowHtml(br, { compact = false } = {}) {
        if (!br || !br.irpfApplies || Math.abs(br.irpfAmount) <= 0.004) return '';
        const rStr = fmtTaxRate(br.irpfRate);
        const partialNote = Math.abs(br.irpfBase - br.base) > 0.01 ? (' s/ ' + fmtEuro(br.irpfBase)) : '';
        if (compact) {
          return '<p class="text-amber-800">Retención IRPF (−' + rStr + '%' + partialNote + '): <strong class="font-mono">' + fmtEuro(-br.irpfAmount) + '</strong></p>';
        }
        return '<div class="flex justify-between text-amber-800"><span>Retención IRPF (−' + rStr + '%' + partialNote + ')</span><span class="font-mono font-medium">' + fmtEuro(-br.irpfAmount) + '</span></div>';
      }

      function applyDiscountToLine(line, res) {
        if (!line || !res) return;
        const pct = clampDiscountPct(res.discountPct);
        if (pct > 0) {
          line.discountPct = pct;
          line.discountMode = res.discountMode === 'inverse' ? 'inverse' : 'direct';
          const reason = String(res.discountReason || '').trim();
          if (reason) line.discountReason = reason;
          else delete line.discountReason;
        } else {
          delete line.discountPct;
          delete line.discountMode;
          delete line.discountReason;
        }
      }

      function renderDiscountBtnHtml(dataAttr, pricing, disabled) {
        const has = pricing && pricing.hasDiscount;
        const tip = has
          ? ('Editar descuento (−' + fmtDiscountPct(pricing.discountPct) + (pricing.discountReason ? ' · ' + pricing.discountReason : '') + ')')
          : 'Aplicar descuento sobre bruto';
        const cls = has
          ? 'w-7 h-7 rounded border border-status-confirmed-fg/30 bg-status-confirmed-bg/70 text-status-confirmed-fg hover:bg-status-confirmed-bg disabled:opacity-40 flex items-center justify-center'
          : 'w-7 h-7 rounded text-light-outline hover:text-light-primary hover:bg-light-secondary-container/40 disabled:opacity-40 flex items-center justify-center';
        return '<button type="button" ' + dataAttr + (disabled ? ' disabled' : '') + ' title="' + escHtml(tip) + '" aria-label="' + escHtml(tip) + '" class="' + cls + '">' + discountIconSvg('w-[17px] h-[17px]') + '</button>';
      }

      function openLineDiscountModal({ item, minAllowedLineNet = 0, paidAmount = 0, onApply }) {
        if (!item) return;
        if (!canAction('applyDiscounts')) {
          if (window.showGlobalToast) window.showGlobalToast('Tu perfil no tiene permiso para aplicar descuentos manuales.');
          return;
        }
        let dlg = document.getElementById('line-discount-dialog');
        if (!dlg) {
          dlg = document.createElement('dialog');
          dlg.id = 'line-discount-dialog';
          dlg.className = 'vet-discount-dialog';
          dlg.setAttribute('closedby', 'any');
          dlg.setAttribute('aria-labelledby', 'ldm-title');
          dlg.innerHTML = ''
            + '<div class="px-5 py-3.5 border-b border-light-outline-variant bg-light-surface-container-low/60 flex items-start justify-between gap-3 shrink-0">'
            + '  <div class="min-w-0">'
            + '    <h1 id="ldm-title" class="font-headline text-title-lg text-light-on-surface flex items-center gap-2">' + discountIconSvg('w-5 h-5 text-light-primary shrink-0') + '<span id="ldm-heading-text">Aplicar descuento</span></h1>'
            + '    <p id="ldm-subtitle" class="text-label-sm text-light-outline mt-0.5 truncate"></p>'
            + '  </div>'
            + '  <button type="button" id="ldm-close-btn" aria-label="Cerrar ventana de descuento" class="w-8 h-8 rounded border border-light-outline-variant bg-white text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">close</span></button>'
            + '</div>'
            + '<form id="ldm-form" novalidate class="p-5 space-y-4 overflow-y-auto">'
            + '  <div class="p-1 rounded-lg bg-light-surface-container border border-light-outline-variant grid grid-cols-2 gap-1" role="group" aria-label="Modo de cálculo del descuento">'
            + '    <button type="button" id="ldm-mode-direct" class="ldm-seg-btn h-8 px-2 rounded-md text-label-md text-light-on-surface-variant transition-colors" aria-pressed="true">% Directo (sobre bruto)</button>'
            + '    <button type="button" id="ldm-mode-inverse" class="ldm-seg-btn h-8 px-2 rounded-md text-label-md text-light-on-surface-variant transition-colors" aria-pressed="false">€ Inverso (importe final)</button>'
            + '  </div>'
            + '  <div id="ldm-direct-panel" class="space-y-2">'
            + '    <label for="ldm-pct-input" class="block text-label-md text-light-on-surface font-medium">Cuánto se descuenta (sobre importe bruto)</label>'
            + '    <div class="flex flex-wrap items-center gap-1.5">'
            + '      <button type="button" data-ldm-preset="100" class="ldm-chip h-9 px-3 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">Gratis</button>'
            + '      <button type="button" data-ldm-preset="50" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−50%</button>'
            + '      <button type="button" data-ldm-preset="25" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−25%</button>'
            + '      <button type="button" data-ldm-preset="15" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−15%</button>'
            + '      <button type="button" data-ldm-preset="10" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−10%</button>'
            + '      <div class="relative flex-1 min-w-[104px]">'
            + '        <input id="ldm-pct-input" type="number" min="0" max="100" step="any" inputmode="decimal" autofocus class="w-full h-9 pl-3 pr-7 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-body-md text-right text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />'
            + '        <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-label-md font-mono text-light-outline pointer-events-none">%</span>'
            + '      </div>'
            + '    </div>'
            + '  </div>'
            + '  <div id="ldm-inverse-panel" hidden class="space-y-2">'
            + '    <div class="flex items-center justify-between gap-2">'
            + '      <label for="ldm-target-input" class="block text-label-md text-light-on-surface font-medium">Importe final deseado de la línea (€ IVA incl.)</label>'
            + '      <div class="flex items-center gap-1">'
            + '        <button type="button" id="ldm-inv-free" class="px-2 py-0.5 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-[11px] font-medium text-light-primary">Gratis (0 €)</button>'
            + '        <button type="button" id="ldm-inv-full" class="px-2 py-0.5 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-[11px] font-medium text-light-on-surface-variant">Tarifa</button>'
            + '      </div>'
            + '    </div>'
            + '    <div class="relative">'
            + '      <input id="ldm-target-input" type="number" min="0" step="0.01" inputmode="decimal" class="w-full h-10 pl-3 pr-8 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md text-right text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />'
            + '      <span class="absolute right-3 top-1/2 -translate-y-1/2 text-body-md font-mono text-light-outline pointer-events-none">€</span>'
            + '    </div>'
            + '    <p id="ldm-inverse-hint" class="text-label-sm text-light-primary font-medium"></p>'
            + '  </div>'
            + '  <div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden">'
            + '    <div class="p-3.5 grid grid-cols-3 gap-2">'
            + '      <div>'
            + '        <span class="block text-label-sm text-light-outline">Precio de tarifa</span>'
            + '        <strong id="ldm-sum-tariff" class="block font-mono text-title-md text-light-on-surface mt-0.5">0,00 €</strong>'
            + '        <span id="ldm-sum-tariff-sub" class="block text-[11px] text-light-outline font-mono"></span>'
            + '      </div>'
            + '      <div>'
            + '        <span class="block text-label-sm text-light-outline">Se descuenta</span>'
            + '        <strong id="ldm-sum-discount" class="block font-mono text-title-md text-status-urgent-fg mt-0.5">0,00 €</strong>'
            + '        <span id="ldm-sum-discount-sub" class="block text-[11px] text-status-urgent-fg/80 font-mono"></span>'
            + '      </div>'
            + '      <div class="text-right">'
            + '        <span class="block text-label-sm text-light-outline">Total línea</span>'
            + '        <strong id="ldm-sum-final" class="block font-mono text-title-md text-status-confirmed-fg mt-0.5">0,00 €</strong>'
            + '        <span id="ldm-sum-final-sub" class="block text-[11px] text-light-outline font-mono"></span>'
            + '      </div>'
            + '    </div>'
            + '    <div id="ldm-fiscal-strip" class="px-3.5 py-2 border-t border-light-outline-variant bg-white/65 text-[11px] font-mono text-light-on-surface-variant flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5"></div>'
            + '  </div>'
            + '  <div class="space-y-1.5">'
            + '    <label for="ldm-reason-select" class="block text-label-md text-light-on-surface font-medium">Motivo <span class="font-normal text-light-outline">(opcional · uso interno)</span></label>'
            + '    <select id="ldm-reason-select" class="w-full h-9 px-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-white focus:border-light-primary">'
            + '      <option value="">Sin especificar…</option>'
            + DISCOUNT_REASONS.map(r => '<option value="' + escHtml(r) + '">' + escHtml(r) + '</option>').join('')
            + '      <option value="__other__">Otro motivo…</option>'
            + '    </select>'
            + '    <input id="ldm-reason-custom" hidden type="text" maxlength="90" placeholder="Escribe el motivo interno…" class="w-full h-9 px-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-white focus:border-light-primary" />'
            + '  </div>'
            + '  <p id="ldm-error" hidden role="alert" class="p-2.5 rounded bg-status-urgent-bg text-status-urgent-fg text-label-md"></p>'
            + '  <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">'
            + '    <button type="button" id="ldm-remove-btn" hidden class="h-9 px-3 rounded border border-status-cancelled-fg/35 bg-white text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg/40">Quitar descuento</button>'
            + '    <div class="flex items-center gap-2 ml-auto">'
            + '      <button type="button" id="ldm-cancel-btn" class="h-9 px-4 rounded border border-light-outline-variant bg-white text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Cancelar</button>'
            + '      <button type="submit" id="ldm-apply-btn" class="h-9 px-4 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container disabled:opacity-45">Aplicar descuento</button>'
            + '    </div>'
            + '  </div>'
            + '</form>';
          document.body.appendChild(dlg);
          if (!('closedBy' in HTMLDialogElement.prototype)) {
            const isOut = (e) => {
              const r = dlg.getBoundingClientRect();
              return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            let downOut = false;
            dlg.addEventListener('pointerdown', (e) => { downOut = isOut(e); });
            dlg.addEventListener('pointerup', (e) => { if (downOut && isOut(e)) dlg.close(); });
          }
        }

        const basePricing = calcLinePricing(item);
        const grossTotal = basePricing.grossTotal;
        const minNet = Math.max(0, Number(minAllowedLineNet) || 0);
        let mode = basePricing.discountMode || 'direct';
        let currentPct = basePricing.discountPct;

        const elHeading = document.getElementById('ldm-heading-text');
        const elSubtitle = document.getElementById('ldm-subtitle');
        const btnDirect = document.getElementById('ldm-mode-direct');
        const btnInverse = document.getElementById('ldm-mode-inverse');
        const directPanel = document.getElementById('ldm-direct-panel');
        const inversePanel = document.getElementById('ldm-inverse-panel');
        const pctInput = document.getElementById('ldm-pct-input');
        const targetInput = document.getElementById('ldm-target-input');
        const invHint = document.getElementById('ldm-inverse-hint');
        const reasonSel = document.getElementById('ldm-reason-select');
        const reasonCustom = document.getElementById('ldm-reason-custom');
        const errEl = document.getElementById('ldm-error');
        const removeBtn = document.getElementById('ldm-remove-btn');
        const applyBtn = document.getElementById('ldm-apply-btn');

        elHeading.textContent = basePricing.hasDiscount ? 'Editar descuento' : 'Aplicar descuento';
        elSubtitle.textContent = (item.name || item.desc || 'Concepto') + ' · ' + basePricing.qty + (basePricing.qty === 1 ? ' ud.' : ' uds.') + ' · Tarifa ' + fmtEuro(grossTotal) + ' · IVA ' + basePricing.iva + '%';
        removeBtn.hidden = !basePricing.hasDiscount;
        targetInput.max = grossTotal > 0 ? grossTotal.toFixed(2) : '0';

        // Initialize reason
        if (!basePricing.discountReason) {
          reasonSel.value = '';
          reasonCustom.hidden = true;
          reasonCustom.value = '';
        } else if (DISCOUNT_REASONS.includes(basePricing.discountReason)) {
          reasonSel.value = basePricing.discountReason;
          reasonCustom.hidden = true;
          reasonCustom.value = '';
        } else {
          reasonSel.value = '__other__';
          reasonCustom.hidden = false;
          reasonCustom.value = basePricing.discountReason;
        }

        function formatPctForInput(pct) {
          const n = clampDiscountPct(pct);
          if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
          const r2 = Math.round(n * 100) / 100;
          if (Math.abs(n - r2) < 1e-4) return String(r2);
          return String(Number(n.toFixed(4)));
        }

        function renderSummary(validationErr) {
          const p = calcLinePricing({ ...item, discountPct: currentPct });
          document.getElementById('ldm-sum-tariff').textContent = fmtEuro(p.grossTotal);
          document.getElementById('ldm-sum-tariff-sub').textContent = p.qty > 1 ? (p.qty + ' × ' + fmtEuro(p.unitPvp)) : '';
          document.getElementById('ldm-sum-discount').textContent = p.hasDiscount ? ('−' + fmtEuro(p.discountTotal)) : '0,00 €';
          document.getElementById('ldm-sum-discount-sub').textContent = p.hasDiscount ? ('−' + fmtDiscountPct(p.discountPct) + ' sobre bruto') : 'Sin descuento';
          document.getElementById('ldm-sum-final').textContent = fmtEuro(p.netTotal);
          document.getElementById('ldm-sum-final-sub').textContent = p.qty > 1 ? (fmtEuro(p.netUnitPvp) + ' / ud.') : '';
          document.getElementById('ldm-fiscal-strip').innerHTML = ''
            + '<span>Bruto: <strong>' + fmtEuro(p.grossBase) + '</strong></span>'
            + '<span>Dto. bruto: <strong class="text-status-urgent-fg">' + (p.hasDiscount ? '−' + fmtEuro(p.discountBase) : '0,00 €') + '</strong></span>'
            + '<span>Base: <strong>' + fmtEuro(p.netBase) + '</strong></span>'
            + '<span>IVA ' + p.iva + '%: <strong>' + fmtEuro(p.ivaAmount) + '</strong></span>';

          dlg.querySelectorAll('[data-ldm-preset]').forEach(ch => {
            const val = Number(ch.dataset.ldmPreset);
            ch.setAttribute('aria-pressed', String(Math.abs(currentPct - val) < 0.0005));
          });

          if (mode === 'inverse') {
            invHint.textContent = p.hasDiscount
              ? ('Descuento calculado sobre bruto: −' + fmtDiscountPct(p.discountPct) + (p.qty > 1 ? ' · ' + fmtEuro(p.netUnitPvp) + '/ud.' : ''))
              : 'Sin descuento aplicado (0 % sobre bruto).';
          }

          let err = validationErr || '';
          if (!err && grossTotal <= 0 && currentPct > 0) {
            err = 'Esta línea tiene tarifa 0,00 € y no admite descuento.';
          } else if (!err && minNet > 0.005 && p.netTotal + 0.005 < minNet) {
            const maxPct = grossTotal > 0 ? clampDiscountPct(((grossTotal - minNet) / grossTotal) * 100) : 0;
            err = 'El borrador ya tiene ' + fmtEuro(paidAmount) + ' cobrados. Esta línea no puede quedar por debajo de ' + fmtEuro(minNet) + ' (máx. ' + fmtDiscountPct(maxPct) + ').';
          }
          errEl.textContent = err;
          errEl.hidden = !err;
          applyBtn.disabled = Boolean(err);
        }

        function setMode(nextMode, focusInput) {
          mode = nextMode === 'inverse' ? 'inverse' : 'direct';
          btnDirect.setAttribute('aria-pressed', String(mode === 'direct'));
          btnInverse.setAttribute('aria-pressed', String(mode === 'inverse'));
          directPanel.hidden = mode !== 'direct';
          inversePanel.hidden = mode !== 'inverse';
          const p = calcLinePricing({ ...item, discountPct: currentPct });
          pctInput.value = formatPctForInput(currentPct);
          targetInput.value = p.netTotal.toFixed(2);
          if (mode === 'direct') {
            if (focusInput) { pctInput.focus(); pctInput.select(); }
          } else {
            if (focusInput) { targetInput.focus(); targetInput.select(); }
          }
          renderSummary('');
        }

        btnDirect.onclick = () => setMode('direct', true);
        btnInverse.onclick = () => setMode('inverse', true);

        dlg.querySelectorAll('[data-ldm-preset]').forEach(ch => {
          ch.onclick = () => {
            currentPct = Number(ch.dataset.ldmPreset);
            pctInput.value = formatPctForInput(currentPct);
            renderSummary('');
          };
        });

        pctInput.oninput = () => {
          const raw = pctInput.value.trim();
          if (raw === '') { currentPct = 0; renderSummary(''); return; }
          const n = Number(raw);
          if (!Number.isFinite(n) || n < 0 || n > 100) {
            renderSummary('Introduce un porcentaje entre 0 % y 100 %.');
            return;
          }
          currentPct = clampDiscountPct(n);
          renderSummary('');
        };

        targetInput.oninput = () => {
          const raw = targetInput.value.trim();
          if (raw === '') { currentPct = 0; renderSummary(''); return; }
          const target = Number(raw);
          if (!Number.isFinite(target) || target < 0) {
            renderSummary('El importe final no puede ser negativo.');
            return;
          }
          if (target > grossTotal + 0.005) {
            renderSummary('El importe final no puede superar el precio de tarifa (' + fmtEuro(grossTotal) + ').');
            return;
          }
          currentPct = grossTotal > 0 ? clampDiscountPct(((grossTotal - target) / grossTotal) * 100) : 0;
          renderSummary('');
        };

        document.getElementById('ldm-inv-free').onclick = () => {
          currentPct = 100;
          targetInput.value = '0.00';
          renderSummary('');
        };
        document.getElementById('ldm-inv-full').onclick = () => {
          currentPct = 0;
          targetInput.value = grossTotal.toFixed(2);
          renderSummary('');
        };

        reasonSel.onchange = () => {
          reasonCustom.hidden = reasonSel.value !== '__other__';
          if (!reasonCustom.hidden) reasonCustom.focus();
        };

        document.getElementById('ldm-close-btn').onclick = () => dlg.close();
        document.getElementById('ldm-cancel-btn').onclick = () => dlg.close();
        removeBtn.onclick = () => {
          dlg.close();
          if (typeof onApply === 'function') onApply({ discountPct: 0, discountMode: 'direct', discountReason: '' });
        };

        document.getElementById('ldm-form').onsubmit = (e) => {
          e.preventDefault();
          if (applyBtn.disabled) return;
          const reason = reasonSel.value === '__other__' ? reasonCustom.value.trim() : reasonSel.value;
          dlg.close();
          if (typeof onApply === 'function') {
            onApply({ discountPct: currentPct, discountMode: mode, discountReason: currentPct > 0 ? reason : '' });
          }
        };

        setMode(mode, false);
        dlg.showModal();
        requestAnimationFrame(() => {
          const targetFocus = mode === 'inverse' ? targetInput : pctInput;
          targetFocus.focus();
          targetFocus.select();
        });
      }

      function renderGlobalDiscountBtnHtml(dataAttr, items, disabled, label) {
        const list = Array.isArray(items) ? items : [];
        const isDisabled = Boolean(disabled) || !list.length;
        const pricings = list.map(it => calcLinePricing(it));
        const discLines = pricings.filter(p => p.hasDiscount);
        const allSame = discLines.length === list.length && list.length > 0
          && discLines.every(p => Math.abs(p.discountPct - discLines[0].discountPct) < 0.0005);
        const hasAny = discLines.length > 0;
        const baseLbl = label || 'Descuento global';
        const text = allSame
          ? (baseLbl + ' (' + (discLines[0].discountPct >= 100 ? 'Gratis' : ('−' + fmtDiscountPct(discLines[0].discountPct))) + ')')
          : baseLbl;
        const tip = hasAny
          ? ('Editar o quitar descuento en todos los conceptos (' + discLines.length + '/' + list.length + ' con descuento)')
          : 'Aplicar un descuento directamente a todos los conceptos';
        const cls = hasAny
          ? 'h-7 px-2.5 rounded border border-status-confirmed-fg/35 bg-status-confirmed-bg/65 text-status-confirmed-fg hover:bg-status-confirmed-bg disabled:opacity-40 inline-flex items-center gap-1 text-label-sm font-medium shrink-0'
          : 'h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low disabled:opacity-40 inline-flex items-center gap-1 text-label-sm font-medium shrink-0';
        return '<button type="button" ' + dataAttr + (isDisabled ? ' disabled' : '') + ' title="' + escHtml(tip) + '" aria-label="' + escHtml(tip) + '" class="' + cls + '">' + discountIconSvg('w-[15px] h-[15px] shrink-0') + '<span>' + escHtml(text) + '</span></button>';
      }

      function openGlobalDiscountModal({ title = 'Descuento global', subtitle = '', items = [], paidAmount = 0, onApply }) {
        const list = Array.isArray(items) ? items : [];
        if (!list.length) return;
        if (!canAction('applyDiscounts')) {
          if (window.showGlobalToast) window.showGlobalToast('Tu perfil no tiene permiso para aplicar descuentos manuales.');
          return;
        }
        let dlg = document.getElementById('global-discount-dialog');
        if (!dlg) {
          dlg = document.createElement('dialog');
          dlg.id = 'global-discount-dialog';
          dlg.className = 'vet-discount-dialog';
          dlg.setAttribute('closedby', 'any');
          dlg.setAttribute('aria-labelledby', 'gdm-title');
          dlg.innerHTML = ''
            + '<div class="px-5 py-3.5 border-b border-light-outline-variant bg-light-surface-container-low/60 flex items-start justify-between gap-3 shrink-0">'
            + '  <div class="min-w-0">'
            + '    <h1 id="gdm-title" class="font-headline text-title-lg text-light-on-surface flex items-center gap-2">' + discountIconSvg('w-5 h-5 text-light-primary shrink-0') + '<span id="gdm-heading-text">Descuento global</span></h1>'
            + '    <p id="gdm-subtitle" class="text-label-sm text-light-outline mt-0.5 truncate"></p>'
            + '  </div>'
            + '  <button type="button" id="gdm-close-btn" aria-label="Cerrar descuento global" class="w-8 h-8 rounded border border-light-outline-variant bg-white text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">close</span></button>'
            + '</div>'
            + '<form id="gdm-form" novalidate class="p-5 space-y-4 overflow-y-auto">'
            + '  <div class="p-1 rounded-lg bg-light-surface-container border border-light-outline-variant grid grid-cols-2 gap-1" role="group" aria-label="Modo de cálculo del descuento global">'
            + '    <button type="button" id="gdm-mode-direct" class="ldm-seg-btn h-8 px-2 rounded-md text-label-md text-light-on-surface-variant transition-colors" aria-pressed="true">% Directo (sobre bruto)</button>'
            + '    <button type="button" id="gdm-mode-inverse" class="ldm-seg-btn h-8 px-2 rounded-md text-label-md text-light-on-surface-variant transition-colors" aria-pressed="false">€ Inverso (importe final)</button>'
            + '  </div>'
            + '  <div id="gdm-direct-panel" class="space-y-2">'
            + '    <label for="gdm-pct-input" class="block text-label-md text-light-on-surface font-medium">Descuento a aplicar a todos los conceptos (sobre bruto)</label>'
            + '    <div class="flex flex-wrap items-center gap-1.5">'
            + '      <button type="button" data-gdm-preset="100" class="ldm-chip h-9 px-3 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">Gratis</button>'
            + '      <button type="button" data-gdm-preset="50" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−50%</button>'
            + '      <button type="button" data-gdm-preset="25" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−25%</button>'
            + '      <button type="button" data-gdm-preset="15" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−15%</button>'
            + '      <button type="button" data-gdm-preset="10" class="ldm-chip h-9 px-2.5 rounded-lg border border-light-outline-variant bg-white text-label-md text-light-on-surface transition-colors" aria-pressed="false">−10%</button>'
            + '      <div class="relative flex-1 min-w-[104px]">'
            + '        <input id="gdm-pct-input" type="number" min="0" max="100" step="any" inputmode="decimal" autofocus class="w-full h-9 pl-3 pr-7 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-body-md text-right text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />'
            + '        <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-label-md font-mono text-light-outline pointer-events-none">%</span>'
            + '      </div>'
            + '    </div>'
            + '  </div>'
            + '  <div id="gdm-inverse-panel" hidden class="space-y-2">'
            + '    <div class="flex items-center justify-between gap-2">'
            + '      <label for="gdm-target-input" class="block text-label-md text-light-on-surface font-medium">Importe final deseado del conjunto (€ IVA incl.)</label>'
            + '      <div class="flex items-center gap-1">'
            + '        <button type="button" id="gdm-inv-free" class="px-2 py-0.5 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-[11px] font-medium text-light-primary">Gratis (0 €)</button>'
            + '        <button type="button" id="gdm-inv-full" class="px-2 py-0.5 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-[11px] font-medium text-light-on-surface-variant">Tarifa</button>'
            + '      </div>'
            + '    </div>'
            + '    <div class="relative">'
            + '      <input id="gdm-target-input" type="number" min="0" step="0.01" inputmode="decimal" class="w-full h-10 pl-3 pr-8 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md text-right text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />'
            + '      <span class="absolute right-3 top-1/2 -translate-y-1/2 text-body-md font-mono text-light-outline pointer-events-none">€</span>'
            + '    </div>'
            + '    <p id="gdm-inverse-hint" class="text-label-sm text-light-primary font-medium"></p>'
            + '  </div>'
            + '  <p id="gdm-overwrite-note" hidden class="text-label-sm text-light-outline">Al aplicar, este porcentaje sustituirá los descuentos individuales existentes en los conceptos afectados.</p>'
            + '  <div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden">'
            + '    <div class="p-3.5 grid grid-cols-3 gap-2">'
            + '      <div>'
            + '        <span class="block text-label-sm text-light-outline">Tarifa conjunto</span>'
            + '        <strong id="gdm-sum-tariff" class="block font-mono text-title-md text-light-on-surface mt-0.5">0,00 €</strong>'
            + '        <span id="gdm-sum-tariff-sub" class="block text-[11px] text-light-outline font-mono"></span>'
            + '      </div>'
            + '      <div>'
            + '        <span class="block text-label-sm text-light-outline">Se descuenta</span>'
            + '        <strong id="gdm-sum-discount" class="block font-mono text-title-md text-status-urgent-fg mt-0.5">0,00 €</strong>'
            + '        <span id="gdm-sum-discount-sub" class="block text-[11px] text-status-urgent-fg/80 font-mono"></span>'
            + '      </div>'
            + '      <div class="text-right">'
            + '        <span class="block text-label-sm text-light-outline">Total final</span>'
            + '        <strong id="gdm-sum-final" class="block font-mono text-title-md text-status-confirmed-fg mt-0.5">0,00 €</strong>'
            + '        <span id="gdm-sum-final-sub" class="block text-[11px] text-light-outline font-mono"></span>'
            + '      </div>'
            + '    </div>'
            + '    <div id="gdm-fiscal-strip" class="px-3.5 py-2 border-t border-light-outline-variant bg-white/65 text-[11px] font-mono text-light-on-surface-variant flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5"></div>'
            + '  </div>'
            + '  <div class="space-y-1.5">'
            + '    <label for="gdm-reason-select" class="block text-label-md text-light-on-surface font-medium">Motivo <span class="font-normal text-light-outline">(opcional · uso interno)</span></label>'
            + '    <select id="gdm-reason-select" class="w-full h-9 px-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-white focus:border-light-primary">'
            + '      <option value="">Sin especificar…</option>'
            + DISCOUNT_REASONS.map(r => '<option value="' + escHtml(r) + '">' + escHtml(r) + '</option>').join('')
            + '      <option value="__other__">Otro motivo…</option>'
            + '    </select>'
            + '    <input id="gdm-reason-custom" hidden type="text" maxlength="90" placeholder="Escribe el motivo interno…" class="w-full h-9 px-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-white focus:border-light-primary" />'
            + '  </div>'
            + '  <p id="gdm-error" hidden role="alert" class="p-2.5 rounded bg-status-urgent-bg text-status-urgent-fg text-label-md"></p>'
            + '  <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">'
            + '    <button type="button" id="gdm-remove-btn" hidden class="h-9 px-3 rounded border border-status-cancelled-fg/35 bg-white text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg/40">Quitar descuentos</button>'
            + '    <div class="flex items-center gap-2 ml-auto">'
            + '      <button type="button" id="gdm-cancel-btn" class="h-9 px-4 rounded border border-light-outline-variant bg-white text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Cancelar</button>'
            + '      <button type="submit" id="gdm-apply-btn" class="h-9 px-4 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container disabled:opacity-45">Aplicar a todos</button>'
            + '    </div>'
            + '  </div>'
            + '</form>';
          document.body.appendChild(dlg);
          if (!('closedBy' in HTMLDialogElement.prototype)) {
            const isOut = (e) => {
              const r = dlg.getBoundingClientRect();
              return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            let downOut = false;
            dlg.addEventListener('pointerdown', (e) => { downOut = isOut(e); });
            dlg.addEventListener('pointerup', (e) => { if (downOut && isOut(e)) dlg.close(); });
          }
        }

        const basePricings = list.map(it => calcLinePricing(it));
        const grossTotal = basePricings.reduce((s, p) => s + p.grossTotal, 0);
        const minNet = Math.max(0, Number(paidAmount) || 0);
        const anyHasDiscount = basePricings.some(p => p.hasDiscount);
        const allSamePct = basePricings.length > 0 && basePricings.every(p => Math.abs(p.discountPct - basePricings[0].discountPct) < 0.0005);
        const sharedReason = basePricings.length > 0 && basePricings.every(p => p.discountReason === basePricings[0].discountReason) ? basePricings[0].discountReason : '';
        let mode = 'direct';
        let currentPct = allSamePct ? basePricings[0].discountPct : 0;

        const elHeading = document.getElementById('gdm-heading-text');
        const elSubtitle = document.getElementById('gdm-subtitle');
        const btnDirect = document.getElementById('gdm-mode-direct');
        const btnInverse = document.getElementById('gdm-mode-inverse');
        const directPanel = document.getElementById('gdm-direct-panel');
        const inversePanel = document.getElementById('gdm-inverse-panel');
        const pctInput = document.getElementById('gdm-pct-input');
        const targetInput = document.getElementById('gdm-target-input');
        const invHint = document.getElementById('gdm-inverse-hint');
        const overwriteNote = document.getElementById('gdm-overwrite-note');
        const reasonSel = document.getElementById('gdm-reason-select');
        const reasonCustom = document.getElementById('gdm-reason-custom');
        const errEl = document.getElementById('gdm-error');
        const removeBtn = document.getElementById('gdm-remove-btn');
        const applyBtn = document.getElementById('gdm-apply-btn');

        elHeading.textContent = title || 'Descuento global';
        elSubtitle.textContent = subtitle || (list.length + (list.length === 1 ? ' concepto' : ' conceptos') + ' · Tarifa total ' + fmtEuro(grossTotal));
        removeBtn.hidden = !anyHasDiscount;
        overwriteNote.hidden = !anyHasDiscount;
        targetInput.max = grossTotal > 0 ? grossTotal.toFixed(2) : '0';

        if (!sharedReason) {
          reasonSel.value = '';
          reasonCustom.hidden = true;
          reasonCustom.value = '';
        } else if (DISCOUNT_REASONS.includes(sharedReason)) {
          reasonSel.value = sharedReason;
          reasonCustom.hidden = true;
          reasonCustom.value = '';
        } else {
          reasonSel.value = '__other__';
          reasonCustom.hidden = false;
          reasonCustom.value = sharedReason;
        }

        function fmtPctInput(pct) {
          const n = clampDiscountPct(pct);
          if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
          const r2 = Math.round(n * 100) / 100;
          if (Math.abs(n - r2) < 1e-4) return String(r2);
          return String(Number(n.toFixed(4)));
        }

        function simulateBreakdown(pct) {
          return calcInvoiceBreakdown(list.map(it => ({ ...it, discountPct: pct })));
        }

        function renderSummary(validationErr) {
          const br = simulateBreakdown(currentPct);
          const hasDisc = currentPct > 0.00005;
          document.getElementById('gdm-sum-tariff').textContent = fmtEuro(br.grossTotal);
          document.getElementById('gdm-sum-tariff-sub').textContent = list.length + (list.length === 1 ? ' concepto' : ' conceptos');
          document.getElementById('gdm-sum-discount').textContent = hasDisc ? ('−' + fmtEuro(br.discountTotal)) : '0,00 €';
          document.getElementById('gdm-sum-discount-sub').textContent = hasDisc ? ('−' + fmtDiscountPct(currentPct) + ' sobre bruto') : 'Sin descuento';
          document.getElementById('gdm-sum-final').textContent = fmtEuro(br.total);
          document.getElementById('gdm-sum-final-sub').textContent = hasDisc ? ('Ahorro ' + fmtEuro(br.discountTotal)) : 'Tarifa completa';
          document.getElementById('gdm-fiscal-strip').innerHTML = ''
            + '<span>Bruto: <strong>' + fmtEuro(br.grossBase) + '</strong></span>'
            + '<span>Dto. bruto: <strong class="text-status-urgent-fg">' + (hasDisc ? '−' + fmtEuro(br.discountBase) : '0,00 €') + '</strong></span>'
            + '<span>Base: <strong>' + fmtEuro(br.base) + '</strong></span>'
            + '<span>IVA: <strong>' + fmtEuro(br.iva) + '</strong></span>';

          dlg.querySelectorAll('[data-gdm-preset]').forEach(ch => {
            const val = Number(ch.dataset.gdmPreset);
            ch.setAttribute('aria-pressed', String(Math.abs(currentPct - val) < 0.0005));
          });

          if (mode === 'inverse') {
            invHint.textContent = hasDisc
              ? ('Descuento calculado sobre bruto para todos los conceptos: −' + fmtDiscountPct(currentPct))
              : 'Sin descuento aplicado (0 % sobre bruto).';
          }

          let err = validationErr || '';
          if (!err && grossTotal <= 0 && currentPct > 0) {
            err = 'Los conceptos suman 0,00 € y no admiten descuento.';
          } else if (!err && minNet > 0.005 && br.total + 0.005 < minNet) {
            const maxPct = grossTotal > 0 ? clampDiscountPct(((grossTotal - minNet) / grossTotal) * 100) : 0;
            err = 'Ya hay ' + fmtEuro(minNet) + ' cobrados. El total no puede quedar por debajo de lo cobrado (máx. ' + fmtDiscountPct(maxPct) + ').';
          }
          errEl.textContent = err;
          errEl.hidden = !err;
          applyBtn.disabled = Boolean(err);
        }

        function setMode(nextMode, focusInput) {
          mode = nextMode === 'inverse' ? 'inverse' : 'direct';
          btnDirect.setAttribute('aria-pressed', String(mode === 'direct'));
          btnInverse.setAttribute('aria-pressed', String(mode === 'inverse'));
          directPanel.hidden = mode !== 'direct';
          inversePanel.hidden = mode !== 'inverse';
          const br = simulateBreakdown(currentPct);
          pctInput.value = fmtPctInput(currentPct);
          targetInput.value = br.total.toFixed(2);
          if (mode === 'direct') {
            if (focusInput) { pctInput.focus(); pctInput.select(); }
          } else {
            if (focusInput) { targetInput.focus(); targetInput.select(); }
          }
          renderSummary('');
        }

        btnDirect.onclick = () => setMode('direct', true);
        btnInverse.onclick = () => setMode('inverse', true);

        dlg.querySelectorAll('[data-gdm-preset]').forEach(ch => {
          ch.onclick = () => {
            currentPct = Number(ch.dataset.gdmPreset);
            pctInput.value = fmtPctInput(currentPct);
            renderSummary('');
          };
        });

        pctInput.oninput = () => {
          const raw = pctInput.value.trim();
          if (raw === '') { currentPct = 0; renderSummary(''); return; }
          const n = Number(raw);
          if (!Number.isFinite(n) || n < 0 || n > 100) {
            renderSummary('Introduce un porcentaje entre 0 % y 100 %.');
            return;
          }
          currentPct = clampDiscountPct(n);
          renderSummary('');
        };

        targetInput.oninput = () => {
          const raw = targetInput.value.trim();
          if (raw === '') { currentPct = 0; renderSummary(''); return; }
          const target = Number(raw);
          if (!Number.isFinite(target) || target < 0) {
            renderSummary('El importe final no puede ser negativo.');
            return;
          }
          if (target > grossTotal + 0.005) {
            renderSummary('El importe final no puede superar la tarifa total (' + fmtEuro(grossTotal) + ').');
            return;
          }
          currentPct = grossTotal > 0 ? clampDiscountPct(((grossTotal - target) / grossTotal) * 100) : 0;
          renderSummary('');
        };

        document.getElementById('gdm-inv-free').onclick = () => {
          currentPct = 100;
          targetInput.value = '0.00';
          renderSummary('');
        };
        document.getElementById('gdm-inv-full').onclick = () => {
          currentPct = 0;
          targetInput.value = grossTotal.toFixed(2);
          renderSummary('');
        };

        reasonSel.onchange = () => {
          reasonCustom.hidden = reasonSel.value !== '__other__';
          if (!reasonCustom.hidden) reasonCustom.focus();
        };

        document.getElementById('gdm-close-btn').onclick = () => dlg.close();
        document.getElementById('gdm-cancel-btn').onclick = () => dlg.close();
        removeBtn.onclick = () => {
          dlg.close();
          if (typeof onApply === 'function') onApply({ discountPct: 0, discountMode: 'direct', discountReason: '' });
        };

        document.getElementById('gdm-form').onsubmit = (e) => {
          e.preventDefault();
          if (applyBtn.disabled) return;
          const reason = reasonSel.value === '__other__' ? reasonCustom.value.trim() : reasonSel.value;
          dlg.close();
          if (typeof onApply === 'function') {
            onApply({ discountPct: currentPct, discountMode: mode, discountReason: currentPct > 0 ? reason : '' });
          }
        };

        setMode(mode, false);
        dlg.showModal();
        requestAnimationFrame(() => {
          const targetFocus = mode === 'inverse' ? targetInput : pctInput;
          targetFocus.focus();
          targetFocus.select();
        });
      }

      function getInvoiceBreakdown(inv) {
        return calcInvoiceBreakdown(inv?.items || [], inv);
      }

      function getInvoicePayable(inv) {
        return calcInvoiceBreakdown(inv?.items || [], inv).payableTotal;
      }

      function getInvoiceTotal(inv) {
        return getInvoicePayable(inv);
      }

      function getInvoicePending(inv) {
        if (!inv || inv.status === 'Pagada' || inv.status === 'Anulada') return 0;
        return Math.max(0, Number((getInvoicePayable(inv) - (Number(inv.paidAmount) || 0)).toFixed(2)));
      }

      function getClientPendingDebt(clientId) {
        return state.invoices
          .filter(inv => !inv.isDraft && inv.payerClientId === clientId && (inv.status === 'Pendiente' || inv.status === 'Parcial'))
          .reduce((sum, inv) => sum + getInvoicePending(inv), 0);
      }

      function computeMedStatus(m) {
        if (Number(m.stock) <= 0) return 'Agotado';
        if (m.expiry && /ene 2027|feb 2027/i.test(m.expiry)) return 'Próx. caducidad';
        if (Number(m.stock) <= Number(m.minStock || 3)) return 'Stock bajo';
        return 'Vigente';
      }

      function computeProdStatus(p) {
        if (Number(p.stock) <= 0) return 'Agotado';
        if (Number(p.stock) <= Number(p.minStock || 3)) return 'Stock bajo';
        return 'Disponible';
      }

      function badgeClassFor(status) {
        const map = {
          'Programada': 'bg-status-scheduled-bg text-status-scheduled-fg',
          'Borrador': 'bg-status-scheduled-bg text-status-scheduled-fg',
          'Cita próxima': 'bg-status-scheduled-bg text-status-scheduled-fg',
          'Confirmada': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Activo': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Plan activo': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Vigente': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Disponible': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Pagada': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Cobrada': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Facturada': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Aceptado': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'En espera': 'bg-status-waiting-bg text-status-waiting-fg',
          'Enviado': 'bg-status-consulting-bg text-status-consulting-fg',
          'Pendiente': 'bg-status-waiting-bg text-status-waiting-fg',
          'Parcial': 'bg-status-waiting-bg text-status-waiting-fg',
          'Stock bajo': 'bg-status-waiting-bg text-status-waiting-fg',
          'Próx. caducidad': 'bg-status-waiting-bg text-status-waiting-fg',
          'Próxima': 'bg-status-waiting-bg text-status-waiting-fg',
          'En consulta': 'bg-status-consulting-bg text-status-consulting-fg',
          'En tratamiento': 'bg-status-consulting-bg text-status-consulting-fg',
          'Finalizada': 'bg-status-finished-bg text-status-finished-fg',
          'Cancelada': 'bg-status-cancelled-bg text-status-cancelled-fg',
          'Inasistencia': 'bg-status-inasistencia-bg text-status-inasistencia-fg',
          'En seguimiento': 'bg-status-consulting-bg text-status-consulting-fg',
          'Alta médica': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Cerrado sin alta': 'bg-status-finished-bg text-status-finished-fg',
          'Anulada': 'bg-status-cancelled-bg text-status-cancelled-fg',
          'Rechazado': 'bg-status-cancelled-bg text-status-cancelled-fg',
          'Caducado': 'bg-status-finished-bg text-status-finished-fg',
          'Agotado': 'bg-status-cancelled-bg text-status-cancelled-fg',
          'Baja': 'bg-status-cancelled-bg text-status-cancelled-fg',
          'Ordinario': 'bg-status-scheduled-bg text-status-scheduled-fg',
          'Antibiótico': 'bg-status-consulting-bg text-status-consulting-fg',
          'Estupefaciente': 'bg-status-cancelled-bg text-status-cancelled-fg',
          'Psicótropo': 'bg-status-waiting-bg text-status-waiting-fg',
          'Otros controles especiales': 'bg-status-waiting-bg text-status-waiting-fg',
          'Emitida': 'bg-status-confirmed-bg text-status-confirmed-fg',
          'Notificada PRESVET': 'bg-status-consulting-bg text-status-consulting-fg',
          'Libro oficial': 'bg-status-cancelled-bg text-status-cancelled-fg',
        };
        return map[status] || 'bg-status-finished-bg text-status-finished-fg';
      }

      // --- Shared Shell Behaviors (Sidebar, More Functions, Global Search + Selected Handoff, Notifications, Esc/Backdrop Close) ---
      let selectedSearchContext = null;

      function parseTimeToMinutes(hhmm) {
        const m = /^(\\d{2}):(\\d{2})$/.exec(String(hhmm || '').trim());
        if (!m) return null;
        return Number(m[1]) * 60 + Number(m[2]);
      }

      function isoWeekdayIndex(isoDate) {
        const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(isoDate || '').trim());
        if (!m) return -1;
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return (d.getDay() + 6) % 7;
      }

      function findStaffByNameOrId(nameOrId) {
        return (state.staff || []).find(s => s.id === nameOrId || s.name === nameOrId) || null;
      }

      function getStaffRestBlock(staffOrId, isoDate) {
        if (!isoDate) return null;
        const staff = typeof staffOrId === 'string' ? findStaffByNameOrId(staffOrId) : staffOrId;
        const events = Array.isArray(state.restEvents) ? state.restEvents : [];
        const holiday = events.find(e => e.kind === 'holiday' && e.startDate <= isoDate && isoDate <= (e.endDate || e.startDate));
        if (holiday) {
          return {
            kind: 'holiday',
            event: holiday,
            label: 'Festivo' + (holiday.title ? ': ' + holiday.title : ''),
            reason: 'Día festivo (' + (holiday.title || 'Clínica cerrada') + '). No se pueden asignar citas en esta fecha.',
          };
        }
        if (!staff) return null;
        const rest = events.find(e => e.kind !== 'holiday' && e.staffId === staff.id && e.startDate <= isoDate && isoDate <= (e.endDate || e.startDate));
        if (rest) {
          const kindLabel = rest.kind === 'vacation' ? 'Vacaciones' : 'Ausencia';
          const detail = rest.title ? ' (' + rest.title + ')' : '';
          return {
            kind: rest.kind,
            event: rest,
            label: kindLabel + detail,
            reason: staff.name + ' tiene ' + kindLabel.toLowerCase() + detail + ' este día (Equipo → Descanso).',
          };
        }
        return null;
      }

      function getStaffDaySlots(staffOrId, isoDate) {
        const staff = typeof staffOrId === 'string' ? findStaffByNameOrId(staffOrId) : staffOrId;
        if (!staff || !isoDate) return [];
        const dayIdx = isoWeekdayIndex(isoDate);
        if (dayIdx < 0) return [];
        const week = state.staffSchedules?.[staff.id];
        if (!Array.isArray(week) || !Array.isArray(week[dayIdx])) return [];
        return week[dayIdx]
          .filter(s => parseTimeToMinutes(s.start) !== null && parseTimeToMinutes(s.end) !== null)
          .map(s => ({ start: s.start, end: s.end, startMin: parseTimeToMinutes(s.start), endMin: parseTimeToMinutes(s.end) }))
          .sort((a, b) => a.startMin - b.startMin);
      }

      function checkStaffAvailability(staffOrId, isoDate, timeStr, durationMin) {
        const staff = typeof staffOrId === 'string' ? findStaffByNameOrId(staffOrId) : staffOrId;
        if (!staff || !isoDate) return { ok: true, slots: [], code: 'ok', reason: '' };
        const restBlock = getStaffRestBlock(staff, isoDate);
        if (restBlock) {
          return { ok: false, code: 'rest', rest: restBlock, slots: [], reason: restBlock.reason };
        }
        const slots = getStaffDaySlots(staff, isoDate);
        if (!slots.length) {
          return {
            ok: false,
            code: 'day_off',
            slots: [],
            reason: staff.name + ' tiene día libre este día según Equipo → Horario (sin tramos de trabajo).',
          };
        }
        if (!timeStr) return { ok: true, slots, code: 'ok', reason: '' };
        const startMin = parseTimeToMinutes(timeStr);
        const dur = Math.max(5, Number(durationMin) || 30);
        if (startMin === null) return { ok: false, code: 'invalid_time', slots, reason: 'Indica una hora de inicio válida.' };
        const endMin = startMin + dur;
        const fits = slots.some(s => startMin >= s.startMin && endMin <= s.endMin);
        if (!fits) {
          const hoursText = slots.map(s => s.start + '–' + s.end).join(' y ');
          const endH = String(Math.floor(endMin / 60)).padStart(2, '0') + ':' + String(endMin % 60).padStart(2, '0');
          return {
            ok: false,
            code: 'outside_hours',
            slots,
            reason: staff.name + ' trabaja de ' + hoursText + ' este día; la cita (' + timeStr + '–' + endH + ') queda fuera de su horario.',
          };
        }
        return { ok: true, slots, code: 'ok', reason: '' };
      }

      function syncActivityNav() {
        const acts = Array.isArray(state.clinic?.economicActivities) ? state.clinic.economicActivities : [];
        const enabledById = new Map(acts.map(a => [a.id, a.enabled !== false]));
        const authed = isSessionAuthenticated();
        document.querySelectorAll('#app-sidebar [data-nav-key]').forEach(el => {
          const key = el.getAttribute('data-nav-key');
          const actId = el.getAttribute('data-nav-activity');
          const actOk = !actId || !enabledById.has(actId) || enabledById.get(actId);
          const permKey = AUTH_NAV_PERMISSION_MAP[key];
          const permOk = !authed || !permKey || canModule(permKey);
          const visible = actOk && permOk;
          el.hidden = !visible;
          el.classList.toggle('hidden', !visible);
        });
        ['almacen-options', 'equipo-options', 'config-options'].forEach(prefix => {
          const wrap = document.getElementById(prefix + '-wrap');
          const sub = document.getElementById(prefix + '-submenu');
          if (!wrap || !sub) return;
          const anyVisible = Array.from(sub.querySelectorAll('a[data-nav-key]')).some(a => !a.hidden);
          wrap.hidden = !anyVisible;
          wrap.classList.toggle('hidden', !anyVisible);
          if (prefix === 'config-options') {
            const sep = sub.querySelector('[role="separator"]');
            if (sep) {
              const topKeys = ['clinica', 'servicios', 'tarifas', 'razas'];
              const botKeys = ['usuarios', 'avisos', 'aplicacion'];
              const hasTop = topKeys.some(k => { const el = sub.querySelector('a[data-nav-key="' + k + '"]'); return el && !el.hidden; });
              const hasBot = botKeys.some(k => { const el = sub.querySelector('a[data-nav-key="' + k + '"]'); return el && !el.hidden; });
              sep.hidden = !(hasTop && hasBot);
            }
          }
        });
        const moreWrap = document.getElementById('more-options-wrap');
        const moreSub = document.getElementById('more-options-submenu');
        const moreDiv = document.getElementById('more-options-divider');
        if (moreWrap && moreSub) {
          const anyMore = Array.from(moreSub.querySelectorAll('a[data-nav-key]')).some(a => !a.hidden);
          moreWrap.hidden = !anyMore;
          moreWrap.classList.toggle('hidden', !anyMore);
          if (moreDiv) moreDiv.hidden = !anyMore;
        }
      }

      function syncClinicBrand() {
        syncActivityNav();
        const link = document.querySelector('.brand-wrap a');
        if (!link) return;
        const name = state.clinic?.name?.trim() || 'VetElRocho';
        link.title = name;
        link.setAttribute('aria-label', name + ' · Agenda');
        link.querySelector('.brand-label').textContent = name;
        const icon = link.querySelector('div');
        link.querySelector('img')?.remove();
        const logoOnly = state.clinic?.hideBrandName === true;
        link.closest('.brand-wrap').classList.toggle('brand-only', logoOnly);
        link.classList.remove('brand-wide');
        icon.style.display = '';
        const src = state.clinic?.logoDataUrl;
        if (!src || !src.startsWith('data:image/')) return;
        const logo = new Image();
        logo.alt = '';
        logo.onload = () => {
          if (logo.isConnected && !logoOnly) link.classList.toggle('brand-wide', logo.naturalWidth > logo.naturalHeight);
        };
        logo.onerror = () => {
          if (!logo.isConnected) return;
          logo.remove();
          icon.style.display = '';
        };
        icon.style.display = 'none';
        link.prepend(logo);
        logo.src = src;
      }

      function initShell() {
        const screenAccess = checkCurrentScreenAccess();
        if (screenAccess.redirected) return;
        syncClinicBrand();
        syncHeaderActiveUser();
        const sidebar = document.getElementById('app-sidebar');
        const toggleBtn = document.getElementById('toggle-sidebar-btn');
        const toggleIcon = document.getElementById('toggle-sidebar-icon');
        if (sidebar && toggleBtn) {
          toggleBtn.addEventListener('click', () => {
            const collapsed = sidebar.classList.toggle('sidebar-collapsed');
            sidebar.classList.toggle('w-56', !collapsed);
            sidebar.classList.toggle('w-16', collapsed);
            if (toggleIcon) toggleIcon.textContent = collapsed ? 'left_panel_open' : 'left_panel_close';
            toggleBtn.setAttribute('aria-label', collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral');
          });
        }

        // Menú de cuenta en cabecera + bloqueo de pantalla (Ctrl+Shift+L)
        const accBtn = document.getElementById('header-account-btn');
        const accMenu = document.getElementById('header-account-menu');
        if (accBtn && accMenu) {
          accBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = accMenu.hidden;
            accMenu.hidden = !open;
            accBtn.setAttribute('aria-expanded', String(open));
          });
          document.addEventListener('click', (e) => {
            if (!accMenu.hidden && !accMenu.contains(e.target) && !accBtn.contains(e.target)) {
              accMenu.hidden = true;
              accBtn.setAttribute('aria-expanded', 'false');
            }
          });
        }
        document.getElementById('header-lock-btn')?.addEventListener('click', lockScreenSession);
        document.getElementById('header-logout-btn')?.addEventListener('click', logoutSession);
        document.addEventListener('keydown', (e) => {
          if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
            e.preventDefault();
            lockScreenSession();
          }
          if (e.key === 'Escape' && accMenu && !accMenu.hidden) {
            accMenu.hidden = true;
            accBtn?.setAttribute('aria-expanded', 'false');
          }
        });

        const newTaskHeaderBtn = document.getElementById('header-new-task-btn');
        if (newTaskHeaderBtn && !canModule('agenda')) {
          newTaskHeaderBtn.hidden = true;
          newTaskHeaderBtn.classList.add('hidden');
        }
        if (!canModule('config_avisos')) {
          document.querySelectorAll('#notifications-panel a[href*="ConfiguracionAvisos.html"]').forEach(a => {
            a.hidden = true;
            a.classList.add('hidden');
          });
        }
        if (!screenAccess.ok) {
          renderAccessDeniedView(screenAccess.reason);
        }

        function bindSidebarAccordion(prefix) {
          const btn = document.getElementById(prefix + '-btn');
          const sub = document.getElementById(prefix + '-submenu');
          const chev = document.getElementById(prefix + '-chevron');
          if (!btn || !sub) return;
          btn.addEventListener('click', () => {
            const willOpen = sub.hidden;
            sub.hidden = !willOpen;
            btn.setAttribute('aria-expanded', String(willOpen));
            if (chev) chev.textContent = willOpen ? 'expand_less' : 'expand_more';
          });
        }
        bindSidebarAccordion('more-options');
        bindSidebarAccordion('equipo-options');
        bindSidebarAccordion('almacen-options');
        bindSidebarAccordion('config-options');

        // Notifications
        const notifBtn = document.getElementById('notifications-btn');
        const notifPanel = document.getElementById('notifications-panel');
        const notifList = document.getElementById('notifications-list');
        const notifBadge = document.getElementById('notifications-badge');
        const markReadBtn = document.getElementById('mark-all-notifs-read');

        function getDynamicCashBellAlerts() {
          if (typeof getCashStatusInfo !== 'function') return [];
          if (typeof canModule === 'function' && !canModule('caja')) return [];
          const bellEv = (state.notificationSettings?.internalBell?.events || []).find(e => e && e.id === 'bell-cash-pending');
          if (bellEv && bellEv.enabled === false) return [];
          const info = getCashStatusInfo();
          const alerts = [];
          if (info.isOverdue) {
            const detail = info.hasLaterDayMovements
              ? 'Abierta desde ' + info.sessionDateLabel + ' con ' + info.laterDayMovements.length + ' movimiento(s) posterior(es). Revísala para cerrar o separar jornadas.'
              : 'Abierta desde ' + info.sessionDateLabel + ' y pendiente de recuento y cierre.';
            alerts.push({
              id: 'sys-cash-overdue',
              target: '../caja/Caja.html',
              title: 'Caja pendiente de cierre (' + info.sessionDateLabel + ')',
              detail,
              time: 'Atención · Caja',
              isWarning: true,
              read: false,
            });
          }
          if (info.pendingQueueCount > 0) {
            alerts.push({
              id: 'sys-cash-pending-queue',
              target: '../caja/Caja.html',
              title: info.pendingQueueCount + (info.pendingQueueCount === 1 ? ' movimiento pendiente de incorporar a Caja' : ' movimientos pendientes de incorporar a Caja'),
              detail: 'Registrado(s) con la caja cerrada (' + fmtEuro(info.pendingQueueTotal) + '). Abre la caja para incorporarlos.',
              time: 'Atención · Caja',
              isWarning: true,
              read: false,
            });
          }
          return alerts;
        }

        function updateSidebarCashDot() {
          const dot = document.getElementById('sidebar-cash-alert-dot');
          if (!dot || typeof getCashStatusInfo !== 'function') return;
          const info = getCashStatusInfo();
          if (!info.isOverdue && info.pendingQueueCount === 0) {
            dot.hidden = true;
            dot.textContent = '';
            return;
          }
          dot.hidden = false;
          if (info.pendingQueueCount > 0) {
            dot.textContent = String(info.pendingQueueCount);
            dot.className = 'ml-auto inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-status-waiting-fg text-white text-[10px] font-mono font-semibold shrink-0';
            dot.title = info.pendingQueueCount + ' movimiento(s) pendiente(s) de incorporar a Caja' + (info.isOverdue ? ' · Caja del ' + info.sessionDateLabel + ' pendiente de cierre' : '');
          } else {
            dot.textContent = '';
            dot.className = 'ml-auto inline-flex items-center justify-center w-2.5 h-2.5 rounded-full bg-status-waiting-fg shrink-0';
            dot.title = 'Caja abierta del ' + info.sessionDateLabel + ' pendiente de cierre';
          }
        }

        function renderNotifications() {
          if (!notifList) return;
          const cashAlerts = getDynamicCashBellAlerts();
          const allNotifs = [...cashAlerts, ...(state.notifications || [])];
          const unread = cashAlerts.length + (state.notifications || []).filter(n => !n.read).length;
          if (notifBadge) {
            notifBadge.textContent = String(unread);
            notifBadge.hidden = unread === 0;
          }
          notifList.innerHTML = allNotifs.length ? allNotifs.map(n => \`
            <li>
              <a href="\${n.target}" data-notif-id="\${n.id}" class="notif-link block px-gutter-lg py-gutter-md hover:bg-light-surface-container-low transition-colors \${n.read ? 'opacity-65' : ''} \${n.isWarning ? 'bg-status-waiting-bg/35' : ''}">
                <div class="flex items-start justify-between gap-2">
                  <p class="text-label-lg \${n.isWarning ? 'text-status-waiting-fg' : 'text-light-on-surface'}">\${escHtml(n.title)}</p>
                  \${n.read ? '' : (n.isWarning ? '<span class="w-2 h-2 rounded-full bg-status-waiting-fg mt-1.5 shrink-0"></span>' : '<span class="w-2 h-2 rounded-full bg-light-primary mt-1.5 shrink-0"></span>')}
                </div>
                <p class="text-body-sm text-light-on-surface-variant mt-0.5">\${escHtml(n.detail)}</p>
                <p class="text-label-sm \${n.isWarning ? 'text-status-waiting-fg font-medium' : 'text-light-outline'} mt-1">\${escHtml(n.time)}</p>
              </a>
            </li>
          \`).join('') : '<li class="px-gutter-lg py-gutter-lg text-center text-body-sm text-light-outline">Sin notificaciones pendientes.</li>';
          notifList.querySelectorAll('.notif-link').forEach(a => {
            a.addEventListener('click', () => {
              const item = (state.notifications || []).find(x => x.id === a.dataset.notifId);
              if (item) { item.read = true; saveState(state); }
            });
          });
        }
        function refreshCashShellIndicators() {
          updateSidebarCashDot();
          renderNotifications();
        }
        window.refreshCashShellIndicators = refreshCashShellIndicators;
        window.refreshGlobalNotifications = renderNotifications;
        refreshCashShellIndicators();

        if (notifBtn && notifPanel) {
          notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = notifPanel.hidden;
            notifPanel.hidden = !open;
            notifBtn.setAttribute('aria-expanded', String(open));
          });
          document.addEventListener('click', (e) => {
            if (!notifPanel.hidden && !notifPanel.contains(e.target) && !notifBtn.contains(e.target)) {
              notifPanel.hidden = true;
              notifBtn.setAttribute('aria-expanded', 'false');
            }
          });
        }
        if (markReadBtn) {
          markReadBtn.addEventListener('click', () => {
            state.notifications.forEach(n => { n.read = true; });
            saveState(state);
            renderNotifications();
          });
        }

        // Global Search + Ctrl+K + Handoff to Nueva Consulta / Visita
        const searchForm = document.getElementById('global-search-form');
        const searchInput = document.getElementById('global-search-input');
        const searchResults = document.getElementById('global-search-results');
        const selectedPill = document.getElementById('global-search-selected-pill');
        function updateHeaderCtasWithSelection() {
          if (selectedPill) {
            selectedPill.textContent = selectedSearchContext?.label || '';
            selectedPill.hidden = !selectedSearchContext;
          }
        }
        searchForm?.addEventListener('submit', (e) => e.preventDefault());
        if (searchInput && searchResults) {
          document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
              e.preventDefault();
              searchInput.focus();
              searchInput.select();
            }
            if (e.key === 'Escape') {
              searchResults.hidden = true;
              document.querySelectorAll('.modal-surface:not([hidden])').forEach(m => { m.hidden = true; });
            }
          });

          function renderGlobalResults(q) {
            const term = q.trim().toLowerCase();
            if (!term) { searchResults.hidden = true; return; }
            const petHits = state.pets.filter(p => {
              const owner = getClientById(p.clientId);
              return p.name.toLowerCase().includes(term) || p.breed.toLowerCase().includes(term) || p.chip.toLowerCase().includes(term) || owner.name.toLowerCase().includes(term) || owner.phone.toLowerCase().includes(term);
            }).slice(0, 5);
            const cliHits = state.clients.filter(c =>
              c.name.toLowerCase().includes(term) || c.phone.toLowerCase().includes(term) || (c.phone2 || '').toLowerCase().includes(term) || c.dni.toLowerCase().includes(term)
            ).slice(0, 4);

            if (!petHits.length && !cliHits.length) {
              searchResults.innerHTML = '<div class="px-gutter-lg py-gutter-md text-body-sm text-light-outline">Sin coincidencias para "' + escHtml(q) + '".</div>';
              searchResults.hidden = false;
              return;
            }
            let html = '';
            if (petHits.length) {
              const canHist = canModule('mascotas') && (canAction('clinicalWrite') || canModule('consultas'));
              const canPetCard = canModule('mascotas');
              const canApt = canModule('agenda');
              const canVisit = canModule('consultas') && canAction('clinicalWrite');
              html += '<div class="px-gutter-md py-1.5 bg-light-surface-container-low text-label-sm uppercase tracking-wide text-light-outline">Mascotas / Pacientes</div><div class="divide-y divide-light-outline-variant">';
              html += petHits.map(p => {
                const owner = getClientById(p.clientId);
                return \`<div class="px-gutter-md py-gutter-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2">
                  <button type="button" data-sel-pet="\${p.id}" data-sel-client="\${owner.id}" data-sel-label="\${escHtml(p.name)}" class="gs-select-btn text-left min-w-0 flex-1">
                    <p class="text-label-lg text-light-on-surface truncate">\${escHtml(p.name)} <span class="text-body-sm text-light-outline font-normal">· \${escHtml(p.species)} (\${escHtml(p.breed)})</span></p>
                    <p class="text-label-sm text-light-on-surface-variant truncate">\${escHtml(owner.name)} · \${escHtml(owner.phone)}</p>
                  </button>
                  <div class="flex items-center gap-1 shrink-0">
                    \${canHist ? \`<a href="../historial-clinico/HistorialClinico.html?petId=\${p.id}" class="px-2 py-1 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-lowest">Historial</a>\` : (canPetCard ? \`<a href="../mascotas/Mascotas.html?petId=\${p.id}" class="px-2 py-1 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-lowest">Ficha</a>\` : '')}
                    \${canApt ? \`<a href="../cita/Cita.html?mode=new&petId=\${encodeURIComponent(p.id)}&clientId=\${encodeURIComponent(owner.id)}" class="px-2 py-1 rounded bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container whitespace-nowrap">+ Nueva cita</a>\` : ''}
                    \${canVisit ? \`<a href="../consulta-visita/ConsultaVisita.html?mode=new&petId=\${encodeURIComponent(p.id)}&clientId=\${encodeURIComponent(owner.id)}" class="px-2 py-1 rounded bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container whitespace-nowrap">+ Nueva Consulta / Visita</a>\` : ''}
                  </div>
                </div>\`;
              }).join('') + '</div>';
            }
            if (cliHits.length) {
              const canCli = canModule('clientes');
              html += '<div class="px-gutter-md py-1.5 bg-light-surface-container-low border-t border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">Clientes</div><div class="divide-y divide-light-outline-variant">';
              html += cliHits.map(c => {
                return \`<div class="px-gutter-md py-gutter-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2">
                  <button type="button" data-sel-client="\${c.id}" data-sel-label="\${escHtml(c.name)}" class="gs-select-btn text-left min-w-0 flex-1">
                    <p class="text-label-lg text-light-on-surface truncate">\${escHtml(c.name)}</p>
                    <p class="text-label-sm text-light-on-surface-variant truncate">\${escHtml(c.phone)} · \${escHtml(c.dni)}</p>
                  </button>
                  \${canCli ? \`<a href="../clientes/Clientes.html?clientId=\${c.id}" class="px-2 py-1 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-lowest shrink-0">Ver cliente</a>\` : ''}
                </div>\`;
              }).join('') + '</div>';
            }
            searchResults.innerHTML = html;
            searchResults.hidden = false;
            searchResults.querySelectorAll('.gs-select-btn').forEach(btn => {
              btn.addEventListener('click', () => {
                selectedSearchContext = {
                  petId: btn.dataset.selPet || null,
                  clientId: btn.dataset.selClient || null,
                  label: btn.dataset.selLabel || '',
                };
                searchInput.value = selectedSearchContext.label;
                searchResults.hidden = true;
                updateHeaderCtasWithSelection();
              });
            });
          }

          searchInput.addEventListener('input', () => {
            if (selectedSearchContext) {
              selectedSearchContext = null;
              updateHeaderCtasWithSelection();
            }
            renderGlobalResults(searchInput.value);
          });
          document.addEventListener('click', (e) => {
            if (!searchResults.hidden && !searchResults.contains(e.target) && !searchForm.contains(e.target)) {
              searchResults.hidden = true;
            }
          });
        }

        // Modal Nueva tarea (cabecera global)
        const newTaskBtn = document.getElementById('header-new-task-btn');
        const newTaskModal = document.getElementById('new-task-modal');
        const newTaskForm = document.getElementById('new-task-form');
        const ntStaffSel = document.getElementById('nt-staff');
        const ntTitle = document.getElementById('nt-title');
        const ntDetails = document.getElementById('nt-details');
        const ntPriority = document.getElementById('nt-priority');
        const ntDueDate = document.getElementById('nt-due-date');
        const ntClientSearch = document.getElementById('nt-client-search');
        const ntClientResults = document.getElementById('nt-client-results');
        const ntClientClear = document.getElementById('nt-client-clear');
        const ntDeleteBtn = document.getElementById('delete-task-btn');
        const ntReopenBtn = document.getElementById('reopen-task-btn');
        const ntModalTitle = document.getElementById('new-task-modal-title');
        const ntSubmitLabel = document.getElementById('save-task-submit-label');
        let ntSelectedClientId = null;
        let ntEditingTaskId = null;
        let toastTimer = null;

        function showGlobalToast(msg) {
          const toast = document.getElementById('global-toast');
          const txt = document.getElementById('global-toast-msg');
          if (!toast || !txt) return;
          txt.textContent = msg;
          toast.hidden = false;
          if (toastTimer) clearTimeout(toastTimer);
          toastTimer = setTimeout(() => { toast.hidden = true; }, 3800);
        }
        window.showGlobalToast = showGlobalToast;

        document.querySelectorAll('.nt-qdate-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            if (ntDueDate) {
              const offset = Number(btn.dataset.quickOffset || 0);
              ntDueDate.value = addDaysToIso(getTodayIso(), offset);
            }
          });
        });

        function setTaskPriority(prio) {
          if (!ntPriority) return;
          ntPriority.value = prio;
          document.querySelectorAll('.nt-prio-btn').forEach(btn => {
            const on = btn.dataset.prio === prio;
            btn.setAttribute('aria-checked', String(on));
            if (on) {
              btn.className = prio === 'Urgente'
                ? 'nt-prio-btn h-7 rounded-sm text-label-md bg-status-cancelled-fg text-white font-medium transition-colors'
                : (prio === 'Baja'
                  ? 'nt-prio-btn h-7 rounded-sm text-label-md bg-light-secondary-container text-light-on-secondary-container font-medium transition-colors'
                  : 'nt-prio-btn h-7 rounded-sm text-label-md bg-light-primary text-light-on-primary font-medium transition-colors');
            } else {
              btn.className = 'nt-prio-btn h-7 rounded-sm text-label-md text-light-on-surface-variant hover:bg-light-surface-container-lowest transition-colors';
            }
          });
        }

        document.querySelectorAll('.nt-prio-btn').forEach(btn => {
          btn.addEventListener('click', () => setTaskPriority(btn.dataset.prio));
        });

        function renderTaskClientMatches(rawQ) {
          if (!ntClientResults) return;
          const q = (rawQ || '').trim().toLowerCase();
          const list = [...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es'));
          const hits = q ? list.filter(c => c.name.toLowerCase().includes(q) || (c.dni || '').toLowerCase().includes(q)) : list.slice(0, 8);
          ntClientResults.innerHTML = hits.length ? hits.map(c => \`<button type="button" data-nt-cid="\${c.id}" class="nt-cli-opt w-full text-left px-gutter-md py-1.5 hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${c.id === ntSelectedClientId ? 'bg-light-secondary-container/40' : ''}">
            <span class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(c.name)}</span>
            <span class="text-label-sm font-mono text-light-outline shrink-0">\${escHtml(c.dni || '—')}</span>
          </button>\`).join('') : '<div class="px-gutter-md py-2 text-label-sm text-light-outline">Sin clientes coincidentes.</div>';
          ntClientResults.hidden = false;
          ntClientResults.querySelectorAll('.nt-cli-opt').forEach(b => {
            b.addEventListener('click', () => {
              ntSelectedClientId = b.dataset.ntCid;
              const cli = getClientById(ntSelectedClientId);
              ntClientSearch.value = cli.name + (cli.dni && cli.dni !== '—' ? ' (' + cli.dni + ')' : '');
              ntClientResults.hidden = true;
              if (ntClientClear) ntClientClear.hidden = false;
            });
          });
        }

        if (ntClientSearch) {
          ntClientSearch.addEventListener('focus', () => renderTaskClientMatches(ntClientSearch.value));
          ntClientSearch.addEventListener('input', () => {
            if (!ntClientSearch.value.trim()) {
              ntSelectedClientId = null;
              if (ntClientClear) ntClientClear.hidden = true;
            }
            renderTaskClientMatches(ntClientSearch.value);
          });
          document.addEventListener('click', (e) => {
            if (ntClientResults && !ntClientResults.hidden && !ntClientResults.contains(e.target) && e.target !== ntClientSearch) {
              ntClientResults.hidden = true;
            }
          });
        }
        if (ntClientClear) {
          ntClientClear.addEventListener('click', () => {
            ntSelectedClientId = null;
            if (ntClientSearch) ntClientSearch.value = '';
            ntClientClear.hidden = true;
          });
        }

        function openNewTaskModal(existingTask) {
          if (!newTaskModal) return;
          const t = existingTask && existingTask.id ? existingTask : null;
          ntEditingTaskId = t ? t.id : null;
          if (ntModalTitle) ntModalTitle.textContent = t ? 'Editar tarea' : 'Nueva tarea';
          if (ntSubmitLabel) ntSubmitLabel.textContent = t ? 'Guardar cambios' : 'Guardar tarea';
          if (ntDeleteBtn) ntDeleteBtn.hidden = !t;
          if (ntReopenBtn) ntReopenBtn.hidden = !(t && t.status === 'Completada');
          if (ntStaffSel) {
            const defStaffId = t && t.staffId ? t.staffId : '';
            ntStaffSel.innerHTML = buildStaffOptionsHtml(getActiveStaff(), defStaffId, { valueField: 'id', showRole: true, includeEmpty: true, emptyLabel: '— Seleccionar empleado —' });
            ntStaffSel.value = defStaffId || '';
          }
          if (ntTitle) ntTitle.value = t ? (t.title || '') : '';
          if (ntDetails) ntDetails.value = t ? (t.details || '') : '';
          setTaskPriority(t ? (t.priority || 'Normal') : 'Normal');
          if (ntDueDate) ntDueDate.value = t ? (t.dueDate || getTodayIso()) : getTodayIso();
          ntSelectedClientId = t ? (t.clientId || null) : (selectedSearchContext && selectedSearchContext.clientId ? selectedSearchContext.clientId : null);
          if (ntClientSearch) {
            if (ntSelectedClientId) {
              const cli = getClientById(ntSelectedClientId);
              ntClientSearch.value = cli.name + (cli.dni && cli.dni !== '—' ? ' (' + cli.dni + ')' : '');
              if (ntClientClear) ntClientClear.hidden = false;
            } else {
              ntClientSearch.value = '';
              if (ntClientClear) ntClientClear.hidden = true;
            }
          }
          if (ntClientResults) ntClientResults.hidden = true;
          newTaskModal.hidden = false;
          setTimeout(() => ntTitle && ntTitle.focus(), 30);
        }
        window.openTaskModal = openNewTaskModal;

        const closeNewTask = () => { if (newTaskModal) newTaskModal.hidden = true; };
        newTaskBtn?.addEventListener('click', () => openNewTaskModal(null));
        document.getElementById('close-new-task-btn')?.addEventListener('click', closeNewTask);
        document.getElementById('cancel-new-task-btn')?.addEventListener('click', closeNewTask);
        ntDeleteBtn?.addEventListener('click', () => {
          if (!ntEditingTaskId) return;
          if (!confirm('¿Eliminar esta tarea?')) return;
          state.tasks = (state.tasks || []).filter(x => x.id !== ntEditingTaskId);
          saveState(state);
          closeNewTask();
          window.dispatchEvent(new CustomEvent('vetelrocho:tasks-updated'));
          showGlobalToast('Tarea eliminada.');
        });
        ntReopenBtn?.addEventListener('click', () => {
          if (!ntEditingTaskId) return;
          const existing = (state.tasks || []).find(x => x.id === ntEditingTaskId);
          if (!existing) return;
          existing.status = 'Pendiente';
          saveState(state);
          closeNewTask();
          window.dispatchEvent(new CustomEvent('vetelrocho:tasks-updated'));
          showGlobalToast('Tarea reactivada como pendiente.');
        });

        newTaskForm?.addEventListener('submit', (e) => {
          e.preventDefault();
          const staffObj = (state.staff || []).find(s => s.id === ntStaffSel.value);
          if (!staffObj) {
            ntStaffSel.focus();
            showGlobalToast('Selecciona un empleado asignado antes de guardar la tarea.');
            return;
          }
          const title = (ntTitle.value || '').trim();
          if (!title) return;
          const details = (ntDetails.value || '').trim();
          const priority = ntPriority.value || 'Normal';
          const dueDate = ntDueDate.value || getTodayIso();
          const cli = ntSelectedClientId ? getClientById(ntSelectedClientId) : null;
          const [yy, mm, dd] = dueDate.split('-');
          const dueFmt = dd && mm && yy ? (dd + '/' + mm + '/' + yy) : dueDate;
          state.tasks = state.tasks || [];
          if (ntEditingTaskId) {
            const existing = state.tasks.find(x => x.id === ntEditingTaskId);
            if (existing) {
              Object.assign(existing, {
                staffId: staffObj.id,
                staffName: staffObj.name,
                title,
                details,
                priority,
                dueDate,
                clientId: cli ? cli.id : null,
                clientName: cli ? cli.name : null,
              });
            }
            saveState(state);
            closeNewTask();
            window.dispatchEvent(new CustomEvent('vetelrocho:tasks-updated'));
            showGlobalToast('Tarea actualizada (' + staffObj.name + ' · ' + dueFmt + ').');
            return;
          }
          const task = {
            id: 'T-' + dueDate.slice(0, 4) + '-' + String(Date.now()).slice(-4),
            staffId: staffObj.id,
            staffName: staffObj.name,
            title,
            details,
            priority,
            dueDate,
            clientId: cli ? cli.id : null,
            clientName: cli ? cli.name : null,
            status: 'Pendiente',
          };
          state.tasks.unshift(task);
          state.notifications.unshift({
            id: 'notif-task-' + Date.now(),
            title: 'Tarea (' + priority + '): ' + title,
            detail: staffObj.name + ' · Para ' + dueFmt + (cli ? ' · ' + cli.name : ''),
            time: 'Ahora',
            target: '../agenda-principal/AgendaPrincipal.html?tab=tareas',
            read: false,
          });
          saveState(state);
          renderNotifications();
          closeNewTask();
          window.dispatchEvent(new CustomEvent('vetelrocho:tasks-updated'));
          showGlobalToast('Tarea asignada a ' + staffObj.name + ' (' + priority + ' · ' + dueFmt + ').');
        });

        // Backdrop click & Escape closes any modal
        document.querySelectorAll('.modal-surface').forEach(modal => {
          modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.hidden = true;
          });
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            document.querySelectorAll('.modal-surface').forEach(m => { if (!m.hidden) m.hidden = true; });
          }
        });
      }

      // --- Reusable Preview Modal ---
      function openPreviewModal({ title, subtitle, html }) {
        const modal = document.getElementById('preview-modal');
        if (!modal) return;
        document.getElementById('preview-modal-title').textContent = title || 'Vista previa';
        document.getElementById('preview-modal-subtitle').textContent = subtitle || state.clinic.name;
        const logoEl = document.getElementById('preview-modal-logo');
        if (logoEl) {
          const src = state.clinic && state.clinic.logoDataUrl ? state.clinic.logoDataUrl : '';
          if (src) { logoEl.src = src; logoEl.hidden = false; }
          else { logoEl.removeAttribute('src'); logoEl.hidden = true; }
        }
        document.getElementById('preview-modal-body').innerHTML = html || '';
        modal.hidden = false;
      }

      function initPreviewModal() {
        const modal = document.getElementById('preview-modal');
        if (!modal) return;
        const closeFn = () => { modal.hidden = true; };
        document.getElementById('close-preview-modal-btn')?.addEventListener('click', closeFn);
        document.getElementById('done-preview-btn')?.addEventListener('click', closeFn);
        document.getElementById('print-preview-btn')?.addEventListener('click', () => window.print());
      }

      // --- Reusable Checkout & Debt Modal ---
      let checkoutCtx = null;

      function openCheckoutModal({ payerClientId, ownerClientId, petId, petName, currentDocId, currentDocLabel, currentAmount, currentDocs, detectTodayDrafts, referenceDate, onConfirmed }) {
        if (!canAction('collectPayments')) {
          if (window.showGlobalToast) window.showGlobalToast('Tu perfil no tiene permiso para registrar cobros.');
          return;
        }
        const modal = document.getElementById('checkout-modal');
        if (!modal) return;
        const payerInput = document.getElementById('co-payer-search-input');
        const normalizedCurrentDocs = Array.isArray(currentDocs) && currentDocs.length
          ? currentDocs.map(d => ({
              id: d.id,
              label: d.label || d.id,
              activityId: d.activityId || 'vet',
              amount: Number(d.amount) || 0,
              date: d.date || 'Hoy',
            })).filter(d => d.amount > 0.005)
          : (Number(currentAmount) > 0.005 ? [{
              id: currentDocId || 'OPERACION-ACTUAL',
              label: currentDocLabel || 'Operación actual',
              activityId: currentDocId ? drafts.activityOf(state.invoices.find(i => i.id === currentDocId), state) : 'vet',
              amount: Number(currentAmount) || 0,
              date: 'Hoy',
            }] : []);
        const hasLockedDocs = Boolean(currentDocId || (Array.isArray(currentDocs) && currentDocs.length));
        payerInput.disabled = hasLockedDocs;
        const payerResults = document.getElementById('co-payer-results');
        const payerMeta = document.getElementById('co-payer-selected-meta');
        const ownerCli = getClientById(ownerClientId || payerClientId || 'cli1');
        const initialPayer = getClientById(payerClientId || ownerCli.id);

        const sortedPayers = () => [
          ...[...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')),
          { id: 'walkin', name: 'Cliente de paso (Mostrador)', dni: 'SIN NIF' },
        ];

        function normDateKey(val) {
          const s = String(val || '').trim().toLowerCase();
          if (/^\\d{4}-\\d{2}-\\d{2}/.test(s)) return s.slice(0, 10);
          const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
          const m = s.match(/^(\\d{1,2})[ /-]([a-záéíóú]+|\\d{1,2})\\.?[ /-](\\d{4})$/);
          if (!m) return '';
          const mo = Number(m[2]) || (months.indexOf(m[2].slice(0, 3)) + 1);
          if (!mo || mo < 1 || mo > 12) return '';
          return m[3] + '-' + String(mo).padStart(2, '0') + '-' + m[1].padStart(2, '0');
        }

        const nowD = new Date();
        const todayIso = [nowD.getFullYear(), String(nowD.getMonth() + 1).padStart(2, '0'), String(nowD.getDate()).padStart(2, '0')].join('-');
        const refIso = normDateKey(referenceDate);
        const matchDateKeys = new Set([todayIso, refIso].filter(Boolean));

        checkoutCtx = {
          payerClientId: initialPayer.id,
          ownerClientId: ownerCli.id,
          petId: petId || null,
          petName: petName || '',
          currentDocId: currentDocId || (normalizedCurrentDocs[0]?.id || null),
          currentDocLabel: currentDocLabel || (normalizedCurrentDocs[0]?.label || 'Operación actual'),
          currentDocs: normalizedCurrentDocs,
          currentAmount: normalizedCurrentDocs.reduce((s, d) => s + d.amount, 0),
          detectTodayDrafts: Boolean(detectTodayDrafts),
          todayExtras: [],
          includedExtraIds: new Set(),
          method: 'Metálico',
          strategy: 'fifo',
          rows: [],
          onConfirmed,
        };

        function syncPayerDisplay() {
          const p = getClientById(checkoutCtx.payerClientId);
          payerInput.value = p.name;
          payerMeta.textContent = 'Seleccionado: ' + p.name + ' · Doc: ' + (p.dni || '—');
        }

        function renderPayerSuggestions(query) {
          const term = (query || '').trim().toLowerCase();
          const all = sortedPayers();
          const matches = (term
            ? all.filter(c => c.name.toLowerCase().includes(term) || (c.dni || '').toLowerCase().includes(term))
            : all
          ).slice(0, 8);

          if (!matches.length) {
            payerResults.innerHTML = '<div class="px-gutter-sm py-gutter-sm text-label-md text-light-outline">Sin clientes coincidentes por nombre o documento.</div>';
            payerResults.hidden = false;
            return;
          }
          payerResults.innerHTML = matches.map(c => {
            const debt = c.id === 'walkin' ? 0 : getClientPendingDebt(c.id);
            const isSel = c.id === checkoutCtx.payerClientId;
            return \`<button type="button" data-payer-id="\${c.id}" class="co-payer-opt w-full text-left px-gutter-sm py-1.5 hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${isSel ? 'bg-light-secondary-container/40' : ''}">
              <div class="min-w-0">
                <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(c.name)}</p>
                <p class="text-label-sm font-mono text-light-outline">\${escHtml(c.dni || '—')}</p>
              </div>
              \${debt > 0 ? '<span class="px-1.5 py-0.5 rounded-sm bg-status-waiting-bg text-status-waiting-fg font-mono text-[11px] shrink-0">Deuda ' + fmtEuro(debt) + '</span>' : ''}
            </button>\`;
          }).join('');
          payerResults.hidden = false;

          payerResults.querySelectorAll('.co-payer-opt').forEach(btn => {
            btn.addEventListener('click', () => {
              checkoutCtx.payerClientId = btn.dataset.payerId;
              payerResults.hidden = true;
              syncPayerDisplay();
              buildRowsForPayer();
            });
          });
        }

        payerInput.onfocus = () => { payerInput.select(); renderPayerSuggestions(''); };
        payerInput.oninput = () => renderPayerSuggestions(payerInput.value);
        modal.addEventListener('click', (e) => {
          if (!payerResults.hidden && !payerResults.contains(e.target) && e.target !== payerInput) {
            payerResults.hidden = true;
            syncPayerDisplay();
          }
        });
        syncPayerDisplay();

        function findTodayExtraDrafts(pId) {
          if (!checkoutCtx.detectTodayDrafts) return [];
          const currentIds = new Set(checkoutCtx.currentDocs.map(d => d.id));
          return (state.invoices || []).filter(inv => {
            if (!inv.isDraft || currentIds.has(inv.id) || drafts.shared(inv)) return false;
            if (getInvoicePending(inv) <= 0.005) return false;
            const act = drafts.activityOf(inv, state);
            if (act !== 'shop' && act !== 'grooming') return false;
            const dk = normDateKey(inv.date);
            if (!dk || !matchDateKeys.has(dk)) return false;
            const sameParty = inv.payerClientId === pId || (checkoutCtx.petId && inv.petId === checkoutCtx.petId && inv.payerClientId === ownerCli.id);
            return sameParty;
          }).map(inv => ({
            id: inv.id,
            label: inv.origin || inv.id,
            petLabel: inv.petLabel && inv.petLabel !== '—' ? inv.petLabel : '',
            activityId: drafts.activityOf(inv, state),
            amount: Number(getInvoicePending(inv).toFixed(2)),
            date: inv.date || 'Hoy',
            preview: (inv.items || []).map(i => i.desc || i.name).slice(0, 2).join(', '),
          }));
        }

        function renderTodayExtrasBox() {
          const box = document.getElementById('co-today-extras-box');
          const listEl = document.getElementById('co-today-extras-list');
          if (!box || !listEl) return;
          if (!checkoutCtx.todayExtras.length) {
            box.hidden = true;
            listEl.innerHTML = '';
            return;
          }
          box.hidden = false;
          listEl.innerHTML = checkoutCtx.todayExtras.map(ex => {
            const meta = getActivityBadgeMeta(ex.activityId);
            const checked = checkoutCtx.includedExtraIds.has(ex.id);
            return \`<label class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant cursor-pointer hover:border-light-primary/60 text-body-sm">
              <div class="flex items-center gap-2 min-w-0">
                <input type="checkbox" data-extra-id="\${escHtml(ex.id)}" class="co-extra-chk rounded border-light-outline-variant text-light-primary focus:ring-light-primary" \${checked ? 'checked' : ''} />
                <span class="px-1.5 py-0.5 rounded-sm text-[11px] font-medium shrink-0 \${meta.cls}">\${escHtml(meta.label)}</span>
                <div class="min-w-0">
                  <p class="font-medium text-light-on-surface truncate">\${escHtml(ex.label)}\${ex.petLabel ? ' · ' + escHtml(ex.petLabel) : ''}</p>
                  \${ex.preview ? '<p class="text-label-sm text-light-outline truncate">' + escHtml(ex.preview) + '</p>' : ''}
                </div>
              </div>
              <span class="font-mono font-semibold text-light-on-surface shrink-0">\${fmtEuro(ex.amount)}</span>
            </label>\`;
          }).join('');
          listEl.querySelectorAll('.co-extra-chk').forEach(chk => {
            chk.addEventListener('change', () => {
              if (chk.checked) checkoutCtx.includedExtraIds.add(chk.dataset.extraId);
              else checkoutCtx.includedExtraIds.delete(chk.dataset.extraId);
              buildRowsForPayer(false);
            });
          });
          const incAllBtn = document.getElementById('co-include-all-extras');
          if (incAllBtn) {
            const allIn = checkoutCtx.todayExtras.every(ex => checkoutCtx.includedExtraIds.has(ex.id));
            incAllBtn.textContent = allIn ? 'Quitar todos' : 'Incluir todos';
            incAllBtn.onclick = () => {
              if (allIn) checkoutCtx.includedExtraIds.clear();
              else checkoutCtx.todayExtras.forEach(ex => checkoutCtx.includedExtraIds.add(ex.id));
              buildRowsForPayer(false);
            };
          }
        }

        function buildRowsForPayer(refreshExtras = true) {
          const pId = checkoutCtx.payerClientId;
          if (refreshExtras) {
            checkoutCtx.todayExtras = findTodayExtraDrafts(pId);
            const validIds = new Set(checkoutCtx.todayExtras.map(e => e.id));
            checkoutCtx.includedExtraIds = new Set([...checkoutCtx.includedExtraIds].filter(id => validIds.has(id)));
          }
          renderTodayExtrasBox();
          const activeCurrentIds = new Set([
            ...checkoutCtx.currentDocs.map(d => d.id),
            ...checkoutCtx.includedExtraIds,
          ]);
          const prior = state.invoices
            .filter(inv => !inv.isDraft && inv.payerClientId === pId && !activeCurrentIds.has(inv.id) && (inv.status === 'Pendiente' || inv.status === 'Parcial'))
            .map(inv => ({
              id: inv.id,
              date: inv.date,
              activityId: drafts.activityOf(inv, state),
              label: inv.petLabel && inv.petLabel !== '—' ? inv.petLabel + ' · ' + (inv.items[0]?.desc || inv.origin) : (inv.items[0]?.desc || inv.origin),
              pending: getInvoicePending(inv),
              isCurrent: false,
              checked: true,
              alloc: 0,
            }));
          const includedExtras = checkoutCtx.todayExtras.filter(ex => checkoutCtx.includedExtraIds.has(ex.id));
          const currentRows = [...checkoutCtx.currentDocs, ...includedExtras].map(d => ({
            id: d.id,
            date: d.date || 'Hoy',
            activityId: d.activityId || 'vet',
            label: d.label,
            pending: Number(d.amount.toFixed(2)),
            isCurrent: true,
            checked: true,
            alloc: 0,
          }));
          const rows = [...prior, ...currentRows];
          checkoutCtx.rows = rows;
          checkoutCtx.currentAmount = Number(currentRows.reduce((s, r) => s + r.pending, 0).toFixed(2));

          const payer = getClientById(pId);
          const priorTotal = prior.reduce((s, r) => s + r.pending, 0);
          const totalDue = priorTotal + checkoutCtx.currentAmount;
          document.getElementById('co-context-subtitle').textContent = state.clinic.name + ' · Cobro para ' + payer.name;
          document.getElementById('co-owner-ref').textContent = (checkoutCtx.petName ? checkoutCtx.petName + ' · ' : '') + ownerCli.name;
          document.getElementById('co-payer-diff-note').hidden = (pId === ownerCli.id);
          document.getElementById('co-current-amount').textContent = fmtEuro(checkoutCtx.currentAmount);
          document.getElementById('co-prior-debt').textContent = fmtEuro(priorTotal);
          document.getElementById('co-total-due').textContent = fmtEuro(totalDue);

          const paidInput = document.getElementById('co-paid-amount');
          paidInput.value = totalDue.toFixed(2);
          document.getElementById('co-mix-cash').value = (totalDue / 2).toFixed(2);
          document.getElementById('co-mix-card').value = (totalDue - totalDue / 2).toFixed(2);
          recomputeAllocations(true);
        }

        function recomputeAllocations(renderRows = true) {
          const paid = Math.max(0, parseFloat(document.getElementById('co-paid-amount').value) || 0);
          const strat = document.getElementById('co-strategy').value;
          checkoutCtx.strategy = strat;

          if (strat !== 'manual') {
            let rem = paid;
            const ordered = strat === 'current-first'
              ? [...checkoutCtx.rows.filter(r => r.isCurrent), ...checkoutCtx.rows.filter(r => !r.isCurrent)]
              : [...checkoutCtx.rows];
            checkoutCtx.rows.forEach(r => { r.alloc = 0; });
            ordered.forEach(r => {
              if (!r.checked) return;
              const take = Math.min(r.pending, rem);
              r.alloc = Number(take.toFixed(2));
              rem = Number((rem - take).toFixed(2));
            });
          }
          if (renderRows) renderDebtRows();
          updateCheckoutSummaries();
        }

        function updateCheckoutSummaries() {
          const paid = Math.max(0, parseFloat(document.getElementById('co-paid-amount').value) || 0);
          const applied = checkoutCtx.rows.reduce((s, r) => s + (Number(r.alloc) || 0), 0);
          const totalDue = checkoutCtx.rows.reduce((s, r) => s + r.pending, 0);
          const remaining = Math.max(0, totalDue - applied);
          document.getElementById('co-applied-summary').textContent = fmtEuro(applied);
          document.getElementById('co-remaining-summary').textContent = fmtEuro(remaining);
          const change = Math.max(0, paid - applied);
          document.getElementById('co-change-note').textContent = change > 0.009
            ? 'Cambio / excedente a devolver: ' + fmtEuro(change)
            : (remaining > 0.009 ? 'Quedará saldo pendiente en cuenta del cliente pagador' : 'Todas las facturas seleccionadas quedan saldadas');
        }

        function renderDebtRows() {
          const list = document.getElementById('co-debt-list');
          const isManual = checkoutCtx.strategy === 'manual';
          if (!checkoutCtx.rows.length) {
            list.innerHTML = '<div class="p-gutter-lg text-center text-body-sm text-light-outline">Sin importes pendientes para este cliente pagador.</div>';
            return;
          }
          list.innerHTML = checkoutCtx.rows.map((r, idx) => {
            const resText = r.alloc >= r.pending - 0.009 ? 'Saldada' : (r.alloc > 0 ? 'Parcial' : 'Pendiente');
            const resCls = resText === 'Saldada' ? 'bg-status-confirmed-bg text-status-confirmed-fg' : (resText === 'Parcial' ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-status-scheduled-bg text-status-scheduled-fg');
            const actMeta = getActivityBadgeMeta(r.activityId);
            const invObj = state.invoices.find(x => x.id === r.id);
            const rowBr = invObj ? calcInvoiceBreakdown(invObj.items || [], invObj) : null;
            const irpfChip = (rowBr && rowBr.irpfApplies && Math.abs(rowBr.irpfAmount) > 0.005)
              ? '<span class="px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-medium shrink-0 bg-amber-100 text-amber-900" title="Importe ya descontado de retención IRPF (' + fmtTaxRate(rowBr.irpfRate) + ' %)">IRPF −' + fmtTaxRate(rowBr.irpfRate) + '%</span>'
              : '';
            return \`<div class="px-gutter-md py-gutter-sm grid grid-cols-[24px_110px_minmax(0,1fr)_84px_100px_92px] gap-gutter-sm items-center text-body-sm \${r.isCurrent ? 'bg-light-surface-container-low/60' : ''}">
              <input type="checkbox" data-idx="\${idx}" class="co-row-check rounded border-light-outline-variant text-light-primary focus:ring-light-primary" \${r.checked ? 'checked' : ''} />
              <div class="min-w-0">
                <p class="font-mono text-label-md text-light-on-surface truncate">\${escHtml(r.id)}</p>
                <p class="text-label-sm text-light-outline">\${escHtml(r.date)}</p>
              </div>
              <div class="min-w-0 flex items-center gap-1.5">
                <span class="px-1.5 py-0.5 rounded-sm text-[10px] font-medium shrink-0 \${actMeta.cls}">\${escHtml(actMeta.label)}</span>
                <p class="text-body-sm text-light-on-surface truncate">\${escHtml(r.label)}</p>
                \${irpfChip}
              </div>
              <span class="font-mono text-label-md text-light-on-surface text-right">\${fmtEuro(r.pending)}</span>
              <input type="number" step="0.01" min="0" max="\${r.pending}" data-idx="\${idx}" value="\${r.alloc.toFixed(2)}" \${isManual ? '' : 'readonly'} class="co-row-alloc w-full h-8 px-2 rounded border border-light-outline-variant text-right font-mono text-label-md \${isManual ? 'bg-light-surface-container-lowest text-light-on-surface' : 'bg-light-surface-container-low text-light-on-surface-variant'}" />
              <div class="text-right"><span data-res-idx="\${idx}" class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${resCls}">\${resText}</span></div>
            </div>\`;
          }).join('');

          list.querySelectorAll('.co-row-check').forEach(chk => {
            chk.addEventListener('change', () => {
              const r = checkoutCtx.rows[Number(chk.dataset.idx)];
              r.checked = chk.checked;
              if (!r.checked) r.alloc = 0;
              recomputeAllocations(true);
            });
          });
          // Fixed manual input handler: updates badge + summary WITHOUT wiping DOM focus!
          list.querySelectorAll('.co-row-alloc').forEach(inp => {
            inp.addEventListener('input', () => {
              const idx = Number(inp.dataset.idx);
              const r = checkoutCtx.rows[idx];
              const v = Math.min(r.pending, Math.max(0, parseFloat(inp.value) || 0));
              r.alloc = Number(v.toFixed(2));
              r.checked = r.alloc > 0;
              const sum = checkoutCtx.rows.reduce((s, x) => s + x.alloc, 0);
              document.getElementById('co-paid-amount').value = sum.toFixed(2);
              const badge = list.querySelector('[data-res-idx="' + idx + '"]');
              if (badge) {
                const t = r.alloc >= r.pending - 0.009 ? 'Saldada' : (r.alloc > 0 ? 'Parcial' : 'Pendiente');
                badge.textContent = t;
                badge.className = 'inline-flex px-2 py-0.5 rounded-sm text-label-sm ' + (t === 'Saldada' ? 'bg-status-confirmed-bg text-status-confirmed-fg' : (t === 'Parcial' ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-status-scheduled-bg text-status-scheduled-fg'));
              }
              updateCheckoutSummaries();
            });
          });
        }

        document.querySelectorAll('.co-method-btn').forEach(btn => {
          btn.onclick = () => {
            checkoutCtx.method = btn.dataset.method;
            document.querySelectorAll('.co-method-btn').forEach(b => {
              const active = b === btn;
              b.className = active
                ? 'co-method-btn h-10 rounded border border-light-primary bg-light-secondary-container text-light-on-secondary-container text-label-lg flex items-center justify-center gap-1.5'
                : 'co-method-btn h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low text-label-lg flex items-center justify-center gap-1.5';
            });
            const mixBox = document.getElementById('co-mixed-box');
            mixBox.hidden = checkoutCtx.method !== 'Mixto';
            if (checkoutCtx.method === 'Mixto') {
              const paid = parseFloat(document.getElementById('co-paid-amount').value) || 0;
              document.getElementById('co-mix-cash').value = (paid / 2).toFixed(2);
              document.getElementById('co-mix-card').value = (paid - paid / 2).toFixed(2);
            }
          };
        });

        const syncMixedToTotal = () => {
          const c = Math.max(0, parseFloat(document.getElementById('co-mix-cash').value) || 0);
          const t = Math.max(0, parseFloat(document.getElementById('co-mix-card').value) || 0);
          document.getElementById('co-paid-amount').value = (c + t).toFixed(2);
          recomputeAllocations(true);
        };
        document.getElementById('co-mix-cash').oninput = syncMixedToTotal;
        document.getElementById('co-mix-card').oninput = syncMixedToTotal;
        document.getElementById('co-paid-amount').oninput = () => recomputeAllocations(true);
        document.getElementById('co-strategy').onchange = () => recomputeAllocations(true);

        document.getElementById('co-preset-current').onclick = () => {
          document.getElementById('co-strategy').value = 'current-first';
          checkoutCtx.rows.forEach(r => { r.checked = r.isCurrent; });
          document.getElementById('co-paid-amount').value = checkoutCtx.currentAmount.toFixed(2);
          recomputeAllocations(true);
        };
        document.getElementById('co-preset-all').onclick = () => {
          document.getElementById('co-strategy').value = 'fifo';
          checkoutCtx.rows.forEach(r => { r.checked = true; });
          const totalDue = checkoutCtx.rows.reduce((s, r) => s + r.pending, 0);
          document.getElementById('co-paid-amount').value = totalDue.toFixed(2);
          recomputeAllocations(true);
        };

        const closeCo = () => { modal.hidden = true; };
        document.getElementById('close-checkout-btn').onclick = closeCo;
        document.getElementById('cancel-checkout-btn').onclick = closeCo;

        document.getElementById('checkout-form').onsubmit = (e) => {
          e.preventDefault();
          if(!drafts.fresh())return;
          const appliedRows = checkoutCtx.rows.filter(r => r.alloc > 0);
          if(!appliedRows.length || appliedRows.some(r=>r.alloc>r.pending+0.005))return;
          const totalApplied = appliedRows.reduce((s, r) => s + r.alloc, 0);
          // Apply deductions to real invoices in state!
          appliedRows.forEach(r => {
            const inv = state.invoices.find(x => x.id === r.id);
            if (inv) {
              inv.payerClientId = checkoutCtx.payerClientId;
              inv.paidAmount = Number(((Number(inv.paidAmount) || 0) + r.alloc).toFixed(2));
              inv.method = checkoutCtx.method;
              inv.status = inv.isDraft ? 'Borrador' : drafts.settlement(inv);
              if (inv.saleId) {
                const s = (state.sales || []).find(x => x.id === inv.saleId);
                if (s) s.payerClientId = checkoutCtx.payerClientId;
              }
              if (inv.groomingId) {
                const g = (state.groomings || []).find(x => x.id === inv.groomingId);
                if (g) g.payerClientId = checkoutCtx.payerClientId;
              }
            }
          });
          // Registrar el cobro de forma segura en Caja (siempre con fecha real; nunca se pierde si la caja está cerrada)
          let cashOutcome = null;
          if (totalApplied > 0) {
            const payerObj = getClientById(checkoutCtx.payerClientId);
            const nowT = getNowTimeHHMM();
            const todayIsoNow = getTodayIso();
            const byUser = getActiveUserStaff().name;
            const docRefs = appliedRows.map(r => r.id).join(', ');
            const autoOpenChk = document.getElementById('co-auto-open-cash');
            const autoOpenFloatInp = document.getElementById('co-auto-open-float');
            const allowAutoOpen = Boolean(autoOpenChk && !autoOpenChk.disabled && autoOpenChk.checked);
            const openingFloatVal = Math.max(0, parseFloat(autoOpenFloatInp?.value) || 0);
            const regOpts = { allowAutoOpen, openingFloat: openingFloatVal };

            if (checkoutCtx.method === 'Mixto') {
              const cashPart = Math.max(0, parseFloat(document.getElementById('co-mix-cash').value) || 0);
              const cardPart = Math.max(0, Number((totalApplied - cashPart).toFixed(2)));
              if (cashPart > 0) {
                cashOutcome = registerCashMovementSafe({
                  id: 'mov-' + Date.now() + '-c',
                  dateIso: todayIsoNow,
                  time: nowT,
                  type: 'payment',
                  method: 'Efectivo',
                  label: 'Cobro mixto (efectivo) · ' + (docRefs || checkoutCtx.currentDocLabel),
                  clientName: payerObj.name,
                  docRef: appliedRows[0]?.id || '',
                  amount: Number(Math.min(cashPart, totalApplied).toFixed(2)),
                  by: byUser,
                }, regOpts);
              }
              if (cardPart > 0) {
                const resCard = registerCashMovementSafe({
                  id: 'mov-' + Date.now() + '-t',
                  dateIso: todayIsoNow,
                  time: nowT,
                  type: 'payment',
                  method: 'Tarjeta',
                  label: 'Cobro mixto (tarjeta) · ' + (docRefs || checkoutCtx.currentDocLabel),
                  clientName: payerObj.name,
                  docRef: appliedRows[0]?.id || '',
                  amount: cardPart,
                  by: byUser,
                }, regOpts);
                if (!cashOutcome) cashOutcome = resCard;
              }
            } else {
              cashOutcome = registerCashMovementSafe({
                id: 'mov-' + Date.now(),
                dateIso: todayIsoNow,
                time: nowT,
                type: 'payment',
                method: normalizeCashMethod(checkoutCtx.method),
                label: 'Cobro ' + (docRefs || checkoutCtx.currentDocLabel),
                clientName: payerObj.name,
                docRef: appliedRows[0]?.id || '',
                amount: Number(totalApplied.toFixed(2)),
                by: byUser,
              }, regOpts);
            }
          }
          saveState(state);
          if (typeof window.refreshCashShellIndicators === 'function') window.refreshCashShellIndicators();
          modal.hidden = true;
          if (typeof checkoutCtx.onConfirmed === 'function') {
            checkoutCtx.onConfirmed({
              payerClientId: checkoutCtx.payerClientId,
              method: checkoutCtx.method,
              totalApplied,
              appliedRows,
              cashOutcome,
            });
          }
          const payer = getClientById(checkoutCtx.payerClientId);
          let cashReceiptNote = '';
          if (cashOutcome?.destination === 'opened_and_session') {
            const incTxt = cashOutcome.opened?.incorporatedPendingCount
              ? ' y se incorporaron ' + cashOutcome.opened.incorporatedPendingCount + ' movimiento(s) pendiente(s)'
              : '';
            const shiftTxt = (cashOutcome.opened?.shiftNumber || 1) > 1
              ? ' (Turno ' + cashOutcome.opened.shiftNumber + ')'
              : '';
            cashReceiptNote = '<div class="p-gutter-sm rounded border border-status-confirmed-fg/25 bg-status-confirmed-bg/45 text-label-md text-status-confirmed-fg flex items-center gap-1.5"><span class="material-symbols-outlined text-[16px]">lock_open</span><span>Caja de hoy' + escHtml(shiftTxt) + ' abierta automáticamente con ' + fmtEuro(cashOutcome.opened?.openingFloat || 0) + ' de fondo inicial' + escHtml(incTxt) + '.</span></div>';
          } else if (cashOutcome?.destination === 'pending_queue') {
            cashReceiptNote = '<div class="p-gutter-sm rounded border border-status-waiting-fg/30 bg-status-waiting-bg/65 text-label-md text-status-waiting-fg flex items-center gap-1.5"><span class="material-symbols-outlined text-[16px]">schedule</span><span>La caja está cerrada: el movimiento se ha guardado en <strong>Pendientes de incorporar a Caja</strong> y entrará automáticamente al abrirla.</span></div>';
          } else if (cashOutcome?.destination === 'session' && cashOutcome?.overdue) {
            cashReceiptNote = '<div class="p-gutter-sm rounded border border-status-waiting-fg/30 bg-status-waiting-bg/55 text-label-md text-status-waiting-fg flex items-center gap-1.5"><span class="material-symbols-outlined text-[16px]">info</span><span>Anotado con fecha de hoy (' + escHtml(getTodayEsShort()) + ') en la caja abierta pendiente de cierre.</span></div>';
          }
          openPreviewModal({
            title: 'Recibo de cobro emitido',
            subtitle: state.clinic.name + ' · ' + state.clinic.cif,
            html: \`
              <div class="p-gutter-md rounded bg-status-confirmed-bg text-status-confirmed-fg flex items-center gap-gutter-sm">
                <span class="material-symbols-outlined text-[20px]">check_circle</span>
                <span class="text-label-lg">Cobro registrado correctamente por \${fmtEuro(totalApplied)} (\${escHtml(checkoutCtx.method)})</span>
              </div>
              \${cashReceiptNote}
              <div class="grid grid-cols-2 gap-gutter-md border border-light-outline-variant rounded p-gutter-md">
                <div><p class="text-label-sm text-light-outline">Cliente pagador</p><p class="text-title-md text-light-on-surface">\${escHtml(payer.name)}</p><p class="text-label-md text-light-outline">\${escHtml(payer.dni)}</p></div>
                <div><p class="text-label-sm text-light-outline">Fecha y forma de pago</p><p class="text-body-md text-light-on-surface">\${escHtml(getTodayEsShort())} · \${escHtml(checkoutCtx.method)}</p></div>
              </div>
              <div class="border border-light-outline-variant rounded overflow-hidden">
                <div class="px-gutter-md py-gutter-sm bg-light-surface-container-low text-label-sm uppercase text-light-outline grid grid-cols-[120px_1fr_96px]">
                  <span>Documento</span><span>Concepto</span><span class="text-right">Aplicado</span>
                </div>
                <div class="divide-y divide-light-outline-variant">
                  \${appliedRows.map(r => {
                    const m = getActivityBadgeMeta(r.activityId);
                    return \`<div class="px-gutter-md py-gutter-sm grid grid-cols-[120px_1fr_96px] gap-2 items-center">
                      <span class="font-mono text-label-md truncate">\${escHtml(r.id)}</span>
                      <span class="min-w-0 inline-flex items-center gap-1.5"><span class="px-1.5 py-0.5 rounded-sm text-[10px] font-medium shrink-0 \${m.cls}">\${escHtml(m.label)}</span><span class="truncate">\${escHtml(r.label)}</span></span>
                      <span class="font-mono text-right font-semibold">\${fmtEuro(r.alloc)}</span>
                    </div>\`;
                  }).join('')}
                </div>
              </div>
            \`,
          });
        };

        function renderCheckoutCashStatusBox() {
          const box = document.getElementById('co-cash-status-box');
          if (!box || typeof getCashStatusInfo !== 'function') return;
          const info = getCashStatusInfo();
          if (info.isOpen && !info.isOverdue) {
            box.hidden = true;
            box.innerHTML = '';
            return;
          }
          box.hidden = false;
          if (info.isOverdue) {
            box.innerHTML = \`
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="flex items-start gap-2 min-w-0">
                  <span class="material-symbols-outlined text-[19px] text-status-waiting-fg shrink-0 mt-0.5">warning</span>
                  <div class="space-y-0.5">
                    <p class="text-label-lg text-status-waiting-fg">Caja abierta del \${escHtml(info.sessionDateLabel)} pendiente de cierre</p>
                    <p class="text-label-sm text-light-on-surface-variant">Puedes cobrar con normalidad (por ejemplo, si es una urgencia nocturna tras las 00:00 o hay espera en mostrador). El movimiento se guardará con la fecha de hoy (\${escHtml(info.todayLabel)}) para que luego en Caja elijas si incluirlo en ese cierre o pasarlo a la caja de hoy.</p>
                  </div>
                </div>
                <a href="../caja/Caja.html" target="_blank" rel="noopener noreferrer" class="h-7 px-2.5 rounded border border-status-waiting-fg/40 bg-light-surface-container-lowest text-label-sm text-status-waiting-fg hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">Ir a Caja</a>
              </div>
            \`;
            return;
          }
          if (info.canManageCash) {
            const pendingNote = info.pendingQueueCount > 0
              ? ' También se incorporarán ' + info.pendingQueueCount + ' movimiento(s) pendiente(s).'
              : '';
            const isExtraShift = info.todayClosingsCount > 0;
            const lastTodayHour = info.todayClosings[0]?.closedAt ? (' (' + info.todayClosings[0].closedAt + ')') : '';
            const titleText = isExtraShift
              ? ('La caja de hoy ya se cerró (' + info.todayClosingsCount + (info.todayClosingsCount === 1 ? ' cierre hoy' : ' cierres hoy') + lastTodayHour + ')')
              : 'La caja de hoy aún no está abierta';
            const subText = isExtraShift
              ? ('Si estás en un relevo de turno o urgencia, puedes abrir el Turno ' + info.nextShiftNumberForToday + ' de hoy al confirmar este cobro.' + pendingNote)
              : ('Puedes abrirla ahora mismo en un paso con el cambio dejado en el último cierre para no perder el rastro del cobro.' + pendingNote);
            const chkLabel = isExtraShift
              ? ('Abrir el Turno ' + info.nextShiftNumberForToday + ' de hoy al confirmar este cobro')
              : 'Abrir la caja de hoy al confirmar este cobro';
            box.innerHTML = \`
              <div class="flex items-start gap-2">
                <span class="material-symbols-outlined text-[19px] text-status-waiting-fg shrink-0 mt-0.5">lock_open</span>
                <div class="min-w-0 flex-1 space-y-2">
                  <div>
                    <p class="text-label-lg text-status-waiting-fg">\${escHtml(titleText)}</p>
                    <p class="text-label-sm text-light-on-surface-variant">\${escHtml(subText)}</p>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-gutter-md bg-light-surface-container-lowest/90 border border-light-outline-variant rounded px-gutter-md py-gutter-sm">
                    <label for="co-auto-open-cash" class="inline-flex items-center gap-2 cursor-pointer text-label-md text-light-on-surface">
                      <input id="co-auto-open-cash" type="checkbox" checked class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary" />
                      <span>\${escHtml(chkLabel)}</span>
                    </label>
                    <div id="co-auto-open-float-wrap" class="inline-flex items-center gap-1.5">
                      <label for="co-auto-open-float" class="text-label-sm text-light-outline">Fondo inicial (€):</label>
                      <input id="co-auto-open-float" type="number" step="0.01" min="0" value="\${info.lastLeftFloat.toFixed(2)}" class="w-24 h-8 px-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-label-md text-right text-light-on-surface" />
                    </div>
                  </div>
                  <p id="co-closed-queue-hint" hidden class="text-label-sm text-status-waiting-fg">Si no abres la caja ahora, el cobro se guardará en <strong>Pendientes de incorporar a Caja</strong> y entrará automáticamente cuando se abra.</p>
                </div>
              </div>
            \`;
            const chk = document.getElementById('co-auto-open-cash');
            const fWrap = document.getElementById('co-auto-open-float-wrap');
            const qHint = document.getElementById('co-closed-queue-hint');
            if (chk) {
              chk.addEventListener('change', () => {
                if (fWrap) fWrap.hidden = !chk.checked;
                if (qHint) qHint.hidden = chk.checked;
              });
            }
          } else {
            box.innerHTML = \`
              <div class="flex items-start gap-2">
                <span class="material-symbols-outlined text-[19px] text-status-waiting-fg shrink-0 mt-0.5">schedule</span>
                <div class="space-y-0.5">
                  <p class="text-label-lg text-status-waiting-fg">La caja de hoy está cerrada</p>
                  <p class="text-label-sm text-light-on-surface-variant">Tu perfil no tiene permiso para abrir la caja, pero puedes cobrar al cliente sin esperar: el cobro se guardará automáticamente en <strong>Pendientes de incorporar a Caja</strong> hasta que un responsable la abra.</p>
                </div>
              </div>
            \`;
          }
        }

        renderCheckoutCashStatusBox();
        buildRowsForPayer();
        modal.hidden = false;
      }

      // --- Unified Pet Modal Helper (3 tabs · Config Species/Breeds · Owner Transfer · Legal & Insurance) ---
      function openUnifiedPetModal({ petId, defaultClientId, onSaved }) {
        const modal = document.getElementById('pet-modal');
        if (!modal) return;
        const pet = petId ? getPetById(petId) : null;
        const originalClientId = pet ? pet.clientId : (defaultClientId || state.clients[0].id);
        let selectedClientId = originalClientId;
        let ownerUnlocked = !pet;

        const PM_TAB_KEYS = ['general', 'clinical', 'legal'];
        let activePetTab = 'general';

        function setPetModalTab(tabKey) {
          activePetTab = PM_TAB_KEYS.includes(tabKey) ? tabKey : 'general';
          PM_TAB_KEYS.forEach(k => {
            const btn = document.getElementById('pm-tab-btn-' + k);
            const panel = document.getElementById('pm-panel-' + k);
            const isActive = k === activePetTab;
            if (btn) {
              btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
              btn.tabIndex = isActive ? 0 : -1;
              btn.className = 'pm-tab-btn py-2.5 border-b-2 text-label-lg inline-flex items-center gap-1.5 whitespace-nowrap '
                + (isActive ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
            }
            if (panel) panel.hidden = !isActive;
          });
        }

        modal.querySelectorAll('.pm-tab-btn').forEach(btn => {
          btn.onclick = () => setPetModalTab(btn.dataset.pmTab);
          btn.onkeydown = (e) => {
            const idx = PM_TAB_KEYS.indexOf(btn.dataset.pmTab);
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              const next = PM_TAB_KEYS[(idx + 1) % PM_TAB_KEYS.length];
              setPetModalTab(next);
              document.getElementById('pm-tab-btn-' + next)?.focus();
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              const prev = PM_TAB_KEYS[(idx - 1 + PM_TAB_KEYS.length) % PM_TAB_KEYS.length];
              setPetModalTab(prev);
              document.getElementById('pm-tab-btn-' + prev)?.focus();
            }
          };
        });

        const speciesSel = document.getElementById('pm-species');
        const breedSel = document.getElementById('pm-breed');
        const pppCb = document.getElementById('pm-ppp');
        const workCb = document.getElementById('pm-working-dog');
        const canineNote = document.getElementById('pm-canine-only-note');
        const pppHint = document.getElementById('pm-ppp-annex-hint');
        const copyInsBtn = document.getElementById('pm-copy-owner-ins-btn');
        const formFeedback = document.getElementById('pm-form-feedback');

        function populateSpeciesSelect(selectedSp) {
          const catalog = getSpeciesCatalog();
          const names = catalog.map(s => s.name);
          if (selectedSp && !names.includes(selectedSp)) names.push(selectedSp);
          speciesSel.innerHTML = names.map(n => \`<option value="\${escHtml(n)}">\${escHtml(n)}</option>\`).join('');
          speciesSel.value = selectedSp && names.includes(selectedSp) ? selectedSp : (names[0] || 'Perro');
        }

        function syncCanineLegalState() {
          const isDog = speciesSel.value === 'Perro';
          pppCb.disabled = !isDog;
          workCb.disabled = !isDog;
          canineNote.hidden = isDog;
          const fs = document.getElementById('pm-canine-legal-fieldset');
          if (fs) fs.classList.toggle('opacity-55', !isDog);
          if (!isDog) {
            pppHint.hidden = true;
          } else {
            const br = getBreedsForSpecies('Perro').find(b => b.name === breedSel.value);
            pppHint.hidden = !(br && br.isPppAnnex1);
          }
        }

        function populateBreedSelect(speciesName, selectedBreed) {
          const breeds = getBreedsForSpecies(speciesName);
          const names = breeds.map(b => b.name);
          const opts = ['<option value="">Sin especificar</option>'];
          if (selectedBreed && !names.includes(selectedBreed)) {
            opts.push(\`<option value="\${escHtml(selectedBreed)}">\${escHtml(selectedBreed)} (previa)</option>\`);
          }
          breeds.forEach(b => {
            opts.push(\`<option value="\${escHtml(b.name)}">\${escHtml(b.name)}\${b.isPppAnnex1 ? ' · PPP Anexo I' : ''}</option>\`);
          });
          breedSel.innerHTML = opts.join('');
          breedSel.value = selectedBreed || '';
          syncCanineLegalState();
        }

        speciesSel.onchange = () => {
          populateBreedSelect(speciesSel.value, '');
          if (speciesSel.value !== 'Perro') {
            pppCb.checked = false;
            workCb.checked = false;
          }
          syncCanineLegalState();
        };
        breedSel.onchange = () => syncCanineLegalState();

        const clientIdInput = document.getElementById('pm-client-id');
        const ownerReadonly = document.getElementById('pm-owner-readonly');
        const ownerReadonlyName = document.getElementById('pm-owner-readonly-name');
        const ownerReadonlyMeta = document.getElementById('pm-owner-readonly-meta');
        const ownerPicker = document.getElementById('pm-owner-picker');
        const clientSearch = document.getElementById('pm-client-search');
        const clientResults = document.getElementById('pm-client-results');
        const changeOwnerBtn = document.getElementById('pm-change-owner-btn');
        const undoOwnerBtn = document.getElementById('pm-undo-owner-btn');
        const transferWarn = document.getElementById('pm-transfer-warning');
        const transferWarnText = document.getElementById('pm-transfer-warning-text');
        const savePetBtn = document.getElementById('save-pet-modal-btn');

        function syncOwnerUi() {
          const curCli = getClientById(selectedClientId);
          clientIdInput.value = selectedClientId;
          ownerReadonlyName.textContent = curCli.name;
          ownerReadonlyMeta.textContent = (curCli.dni || '—') + (curCli.phone && curCli.phone !== '—' ? ' · ' + curCli.phone : '');
          ownerReadonly.hidden = ownerUnlocked;
          ownerPicker.hidden = !ownerUnlocked;
          changeOwnerBtn.hidden = !pet || ownerUnlocked;
          undoOwnerBtn.hidden = !pet || !ownerUnlocked;
          if (ownerUnlocked) {
            clientSearch.value = curCli.name + (curCli.dni && curCli.dni !== '—' ? ' (' + curCli.dni + ')' : '');
          }
          copyInsBtn.hidden = !(curCli && (curCli.insurer || curCli.policyNumber));
          const changed = Boolean(pet && selectedClientId !== originalClientId);
          transferWarn.hidden = !changed;
          if (changed) {
            const origCli = getClientById(originalClientId);
            transferWarnText.textContent = 'Cambio de propietario: ' + origCli.name + ' → ' + curCli.name;
            savePetBtn.textContent = 'Confirmar cambio';
          } else {
            savePetBtn.textContent = 'Guardar mascota';
          }
        }

        copyInsBtn.onclick = () => {
          const curCli = getClientById(selectedClientId);
          if (!curCli) return;
          document.getElementById('pm-insurer').value = curCli.insurer || '';
          document.getElementById('pm-policy-number').value = curCli.policyNumber || '';
        };

        function renderOwnerResults(rawQ) {
          const q = (rawQ || '').trim().toLowerCase();
          const list = [...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es'));
          const hits = q
            ? list.filter(c => c.name.toLowerCase().includes(q) || (c.dni || '').toLowerCase().includes(q))
            : list;
          clientResults.innerHTML = hits.length ? hits.map(c => \`<button type="button" data-pm-cid="\${c.id}" class="pm-cli-opt w-full text-left px-gutter-md py-1.5 hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${c.id === selectedClientId ? 'bg-light-secondary-container/40' : ''}">
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(c.name)}</p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(c.phone || '—')}</p>
            </div>
            <span class="text-label-sm font-mono text-light-outline shrink-0">\${escHtml(c.dni || '—')}</span>
          </button>\`).join('') : '<div class="px-gutter-md py-2 text-label-sm text-light-outline">Sin propietarios coincidentes.</div>';
          clientResults.hidden = false;
          clientResults.querySelectorAll('.pm-cli-opt').forEach(btn => {
            btn.addEventListener('click', () => {
              selectedClientId = btn.dataset.pmCid;
              clientResults.hidden = true;
              syncOwnerUi();
            });
          });
        }

        changeOwnerBtn.onclick = () => {
          ownerUnlocked = true;
          syncOwnerUi();
          clientSearch.value = '';
          clientSearch.focus();
          renderOwnerResults('');
        };
        undoOwnerBtn.onclick = () => {
          selectedClientId = originalClientId;
          ownerUnlocked = false;
          clientResults.hidden = true;
          syncOwnerUi();
        };
        clientSearch.onfocus = () => {
          clientSearch.select();
          renderOwnerResults('');
        };
        clientSearch.oninput = () => renderOwnerResults(clientSearch.value);
        modal.onclick = (e) => {
          if (e.target === modal) { clientResults.hidden = true; modal.hidden = true; return; }
          if (!clientResults.hidden && !clientResults.contains(e.target) && e.target !== clientSearch) {
            clientResults.hidden = true;
            syncOwnerUi();
          }
        };

        formFeedback.textContent = '';
        document.getElementById('pet-form').querySelectorAll('[aria-invalid="true"]').forEach(el => el.setAttribute('aria-invalid', 'false'));

        document.getElementById('pet-modal-title').textContent = pet ? 'Editar mascota · ' + pet.name : 'Nueva mascota';
        document.getElementById('pm-id').value = pet ? pet.id : '';
        document.getElementById('pm-name').value = pet ? pet.name : '';
        const initSp = pet ? pet.species : 'Perro';
        populateSpeciesSelect(initSp);
        populateBreedSelect(speciesSel.value, pet ? (pet.breed || '') : '');
        document.getElementById('pm-sex').value = pet ? pet.sex : 'Hembra';
        document.getElementById('pm-neutered').value = pet ? String(Boolean(pet.neutered)) : 'true';
        document.getElementById('pm-dob').value = pet ? (pet.dob + (pet.age ? ' (' + pet.age + ')' : '')) : '';
        document.getElementById('pm-coat-color').value = pet ? (pet.coatColor || '') : '';
        document.getElementById('pm-chip').value = pet ? (pet.chip || '') : '';
        document.getElementById('pm-passport').value = pet ? (pet.passport || '') : '';
        document.getElementById('pm-habitat').value = pet ? (pet.habitat || '') : '';
        document.getElementById('pm-temperament').value = pet ? (pet.temperament || '-') : '-';
        document.getElementById('pm-diet').value = pet ? (pet.diet || '') : '';
        document.getElementById('pm-alerts').value = pet ? (pet.alerts || '') : '';
        document.getElementById('pm-notes').value = pet ? (pet.behaviorNote || '') : '';
        pppCb.checked = pet ? !!pet.isPpp : false;
        workCb.checked = pet ? !!pet.isWorkingDog : false;
        document.getElementById('pm-insurer').value = pet ? (pet.insurer || '') : '';
        document.getElementById('pm-policy-number').value = pet ? (pet.policyNumber || '') : '';

        const exitReasonSel = document.getElementById('pm-exit-reason');
        const exitDateInp = document.getElementById('pm-exit-date');
        const exitDateReq = document.getElementById('pm-exit-date-req');
        const exitNoteEl = document.getElementById('pm-exit-note');
        function syncExitUi() {
          const reason = exitReasonSel.value;
          const isExit = Boolean(reason);
          exitDateInp.disabled = !isExit;
          exitDateInp.required = isExit;
          if (exitDateReq) exitDateReq.hidden = !isExit;
          if (isExit) {
            exitNoteEl.textContent = reason === 'Fallecido'
              ? 'Obligatorio indicar la fecha de baja. La mascota quedará marcada como fallecida y su historial clínico permanecerá consultable.'
              : 'Obligatorio indicar la fecha de baja (en caso de desaparición puede ser aproximada). La mascota quedará marcada como perdida para alerta en recepción y trazabilidad de microchip.';
            exitNoteEl.hidden = false;
          } else {
            exitDateInp.value = '';
            exitDateInp.setAttribute('aria-invalid', 'false');
            exitNoteEl.hidden = true;
            if (formFeedback.textContent.includes('fecha de baja')) formFeedback.textContent = '';
          }
        }
        exitReasonSel.value = pet ? (pet.exitReason || '') : '';
        exitDateInp.value = pet ? (pet.exitDate || '') : '';
        exitReasonSel.onchange = () => {
          syncExitUi();
          if (exitReasonSel.value && !exitDateInp.value) exitDateInp.focus();
        };
        syncExitUi();

        syncCanineLegalState();

        clientResults.hidden = true;
        syncOwnerUi();
        setPetModalTab('general');

        const closeFn = () => { clientResults.hidden = true; modal.hidden = true; };
        document.getElementById('close-pet-modal-btn').onclick = closeFn;
        document.getElementById('cancel-pet-modal-btn').onclick = closeFn;

        document.getElementById('pet-form').oninput = (e) => {
          const el = e.target;
          if (el && el.getAttribute('aria-invalid') === 'true' && el.checkValidity()) {
            el.setAttribute('aria-invalid', 'false');
            formFeedback.textContent = '';
          }
        };

        document.getElementById('pet-form').onsubmit = (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          formFeedback.textContent = '';
          const fields = [...form.querySelectorAll('input, select, textarea')];
          let firstInvalid = null;
          for (const field of fields) {
            if (field.type === 'hidden' || field.disabled) continue;
            const ok = field.checkValidity();
            field.setAttribute('aria-invalid', ok ? 'false' : 'true');
            if (!ok && !firstInvalid) firstInvalid = field;
          }
          if (firstInvalid) {
            const panel = firstInvalid.closest('[role="tabpanel"]');
            if (panel) setPetModalTab(panel.id.replace('pm-panel-', ''));
            formFeedback.textContent = firstInvalid === exitDateInp
              ? 'Debes indicar la fecha de baja (puede ser aproximada en caso de desaparición).'
              : (firstInvalid.validationMessage || 'Completa los campos obligatorios.');
            firstInvalid.focus();
            return;
          }

          const rawDob = document.getElementById('pm-dob').value.trim();
          const dobMatch = rawDob.match(/^([^(]+)(?:\\(([^)]+)\\))?$/);
          const dob = dobMatch ? dobMatch[1].trim() : rawDob || '—';
          const age = dobMatch && dobMatch[2] ? dobMatch[2].trim() : (pet?.age || '—');
          const ownerChanged = Boolean(pet && selectedClientId !== originalClientId);
          const isDog = speciesSel.value === 'Perro';
          const payload = {
            name: document.getElementById('pm-name').value.trim(),
            species: speciesSel.value,
            breed: breedSel.value || 'Mestizo',
            sex: document.getElementById('pm-sex').value,
            neutered: document.getElementById('pm-neutered').value === 'true',
            dob,
            age,
            coatColor: document.getElementById('pm-coat-color').value.trim(),
            chip: document.getElementById('pm-chip').value.trim() || 'Pendiente',
            passport: document.getElementById('pm-passport').value.trim().toUpperCase(),
            habitat: document.getElementById('pm-habitat').value,
            temperament: document.getElementById('pm-temperament').value || '-',
            diet: document.getElementById('pm-diet').value.trim(),
            isPpp: isDog ? pppCb.checked : false,
            isWorkingDog: isDog ? workCb.checked : false,
            insurer: document.getElementById('pm-insurer').value.trim(),
            policyNumber: document.getElementById('pm-policy-number').value.trim(),
            exitReason: exitReasonSel.value,
            exitDate: exitReasonSel.value ? exitDateInp.value : '',
            clientId: selectedClientId,
            alerts: document.getElementById('pm-alerts').value.trim(),
            behaviorNote: document.getElementById('pm-notes').value.trim(),
          };
          let savedPet;
          if (pet) {
            Object.assign(pet, payload);
            savedPet = pet;
            if (ownerChanged) {
              const prevCli = getClientById(originalClientId);
              const nextCli = getClientById(selectedClientId);
              let updatedApts = 0;
              (state.appointments || []).forEach(a => {
                if (a.petId === pet.id && a.status !== 'Finalizada' && a.status !== 'Cancelada') {
                  a.clientId = selectedClientId;
                  updatedApts++;
                }
              });
              state.visits = state.visits || [];
              const nowTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
              const transferSummary = 'Cambio de titularidad: ' + prevCli.name + ' → ' + nextCli.name + (payload.behaviorNote ? ' · Notas: ' + payload.behaviorNote : '');
              state.visits.unshift({
                id: 'V-TR-' + String(Date.now()).slice(-5),
                petId: pet.id,
                clientId: selectedClientId,
                date: getTodayEsShort(),
                time: nowTime,
                vet: getActiveUserStaff().name,
                type: 'Gestión administrativa',
                reason: 'Transferencia de propietario',
                status: 'Finalizada',
                billingStatus: 'Sin cargo',
                anamnesis: transferSummary,
                exploration: '',
                diagnosis: 'Cambio de titularidad registrado (' + prevCli.name + ' → ' + nextCli.name + ')',
                treatment: '',
                prescriptions: [],
                attachments: [],
                billingItems: [],
                items: [],
                vitals: { weight: pet.weight || '', temp: '', fc: '', fr: '', trc: '', mucosas: '' },
              });
              if (window.showGlobalToast) {
                window.showGlobalToast('Propietario cambiado: ' + pet.name + ' transferida a ' + nextCli.name + (updatedApts ? ' (' + updatedApts + ' cita actualizada).' : '.'));
              }
            }
          } else {
            savedPet = {
              id: 'pet-' + Date.now(),
              weight: 0,
              status: 'Activo',
              ...payload,
              lastVisit: '—',
              vaccineStatus: 'Sin registro',
            };
            state.pets.unshift(savedPet);
          }
          saveState(state);
          clientResults.hidden = true;
          modal.hidden = true;
          if (typeof onSaved === 'function') onSaved(savedPet);
        };
        modal.hidden = false;
      }
${renderFollowupRuntimeJs()}
  `;
}
