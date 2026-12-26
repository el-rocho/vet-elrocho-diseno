// Documentos legales y de cumplimiento de VetElRocho (Declaración responsable VERI*FACTU y Aviso de responsabilidad).
// Se inyectan en ConfiguracionAplicacion.html para consulta legible e individualizada y exportación a PDF.

export function getLegalDocsRuntime() {
  function legalDocs(version) {
    const ver = String(version || '1.4.0');
    const issueDate = ver === '1.4.1' ? '23/12/2026' : '15/12/2026';

    const declaracion = {
      id: 'declaracion',
      filename: `Declaracion_Responsable_VetElRocho_v${ver.replace(/[^\w.-]/g, '_')}.pdf`,
      shortTitle: 'Declaración responsable (VERI*FACTU)',
      title: 'DECLARACIÓN RESPONSABLE DEL SISTEMA INFORMÁTICO DE FACTURACIÓN',
      subtitle: `Conforme al artículo 13 del Real Decreto 1007/2023 y al artículo 15 de la Orden HAC/1177/2024 · Versión ${ver}`,
      sections: [
        {
          heading: '1.a) Nombre del sistema informático',
          paragraphs: ['VetElRocho — Sistema de Gestión Integral Veterinaria.']
        },
        {
          heading: '1.b) Código identificador del sistema informático',
          paragraphs: ['VR']
        },
        {
          heading: '1.c) Identificador completo de la versión del sistema informático',
          paragraphs: [ver]
        },
        {
          heading: '1.d) Componentes físicos y lógicos, descripción del sistema y principales funcionalidades',
          paragraphs: [
            'VetElRocho es una aplicación de gestión integral veterinaria desarrollada como proyecto de software libre y de código abierto, cuya finalidad es facilitar el acceso a herramientas informáticas de gestión profesional, especialmente a pequeñas clínicas veterinarias y profesionales que inician su actividad.',
            'La aplicación se distribuye gratuitamente bajo licencia GNU Affero General Public License versión 3 (AGPL-3.0), permitiendo su utilización, estudio, modificación y redistribución conforme a las condiciones de dicha licencia.',
            'El sistema dispone de una arquitectura cliente-servidor, diseñada para su instalación en infraestructura propia del usuario (autoalojada) y accesible mediante navegadores web modernos.',
            'Principales componentes del sistema:'
          ],
          bullets: [
            'Aplicación web de gestión clínica y administrativa veterinaria.',
            'Sistema gestor de bases de datos relacional.',
            'Motor de facturación y generación de registros de facturación.',
            'Módulo de comunicación electrónica con la Agencia Estatal de Administración Tributaria (AEAT).',
            'Sistema de autenticación y remisión mediante certificado electrónico cualificado.',
            'Componentes y bibliotecas de terceros debidamente identificados en la documentación técnica del proyecto.'
          ],
          afterParagraphs: ['Principales funcionalidades:'],
          afterBullets: [
            'Gestión de clientes, pacientes, historiales clínicos, citas, consultas, hospitalización y peluquería.',
            'Gestión de medicamentos, recetas veterinarias, productos, servicios, proveedores e inventario.',
            'Expedición de facturas completas, simplificadas, rectificativas y recapitulativas (con soporte de actividades económicas y series).',
            'Generación de registros de facturación de alta y de anulación.',
            'Cálculo de huellas digitales (hash) y encadenamiento cronológico de registros de facturación.',
            'Incorporación de códigos QR reglamentarios y menciones obligatorias en las facturas expedidas.',
            'Remisión automática de registros de facturación a la sede electrónica de la AEAT en modalidad VERI*FACTU.',
            'Gestión de incidencias de red y reintentos automatizados de comunicación.',
            'Consulta, trazabilidad y exportación de información de facturación y libros registro.'
          ]
        },
        {
          heading: '1.e) Indicación de si el sistema informático se produce únicamente para ser utilizado como «VERI*FACTU»',
          paragraphs: [
            'Sí.',
            'El sistema está diseñado y producido para funcionar exclusivamente en modalidad «VERI*FACTU», remitiendo de forma continuada y automatizada los registros de facturación a la Agencia Estatal de Administración Tributaria, sin incorporar opciones de configuración que permitan desactivar dicha modalidad.'
          ]
        },
        {
          heading: '1.f) Indicación de si el sistema informático permite ser utilizado por varios obligados tributarios',
          paragraphs: [
            'No.',
            'Cada instalación independiente del sistema está destinada a gestionar la facturación de un único obligado tributario, pudiendo operar en ella múltiples usuarios autorizados de la misma clínica. El software puede instalarse de forma independiente en distintas clínicas veterinarias.'
          ]
        },
        {
          heading: '1.g) Tipos de firma utilizados para firmar los registros de facturación y de evento en caso de no utilizarse como «VERI*FACTU»',
          paragraphs: [
            'No procede la firma electrónica individual de los registros de facturación ni la generación de registros de eventos firmados, al funcionar el sistema exclusivamente en modalidad «VERI*FACTU» conforme a los artículos 9 y 15.1.g) de la Orden HAC/1177/2024.',
            'La autenticación y remisión de los registros de facturación a los servicios electrónicos de la Agencia Estatal de Administración Tributaria se realiza mediante certificado electrónico cualificado del obligado tributario o de su colaborador social autorizado.'
          ]
        },
        {
          heading: '1.h) Nombre y apellidos o razón social de la persona o entidad productora',
          paragraphs: ['[Nombre y apellidos o razón social del productor]']
        },
        {
          heading: '1.i) Número de identificación fiscal (NIF) de la persona o entidad productora',
          paragraphs: ['[NIF del productor]']
        },
        {
          heading: '1.j) Dirección postal completa de contacto de la persona o entidad productora',
          paragraphs: ['[Dirección postal completa de contacto]']
        },
        {
          heading: '1.k) Manifestación expresa de cumplimiento normativo',
          paragraphs: [
            `La persona o entidad productora anteriormente identificada declara, bajo su responsabilidad, que el sistema informático VetElRocho, en la versión ${ver} identificada en el apartado 1.c), cumple con lo dispuesto en:`
          ],
          bullets: [
            'El artículo 29.2.j) de la Ley 58/2003, de 17 de diciembre, General Tributaria.',
            'El Reglamento que establece los requisitos que deben adoptar los sistemas y programas informáticos o electrónicos que soporten los procesos de facturación de empresarios y profesionales, aprobado por el Real Decreto 1007/2023, de 5 de diciembre.',
            'La Orden HAC/1177/2024, de 17 de octubre, por la que se desarrollan las especificaciones técnicas, funcionales y de contenido.',
            'Las especificaciones técnicas y requisitos complementarios publicados en la sede electrónica de la Agencia Estatal de Administración Tributaria que resulten de aplicación.'
          ],
          afterParagraphs: [
            'El sistema garantiza la integridad, conservación, accesibilidad, legibilidad, trazabilidad e inalterabilidad de los registros de facturación en los términos exigidos por la normativa aplicable.'
          ]
        },
        {
          heading: '1.l) Fecha y lugar de suscripción',
          paragraphs: [
            `Fecha: ${issueDate}`,
            'Lugar: [Localidad], España.',
            'El productor del sistema informático: [Nombre y apellidos o razón social del productor] · [Firma]'
          ]
        },
        {
          heading: 'Anexo · Naturaleza del proyecto y alcance de la declaración',
          paragraphs: [
            '1. Software libre: VetElRocho constituye un proyecto de software libre orientado a facilitar la digitalización y gestión de pequeñas clínicas veterinarias, favoreciendo la independencia tecnológica, la transparencia y el control de sus propios datos.',
            `2. Alcance de la declaración responsable: La presente declaración se refiere exclusivamente a la versión oficial ${ver} del sistema identificada en este documento, sin modificaciones en el sistema informático de facturación. Las versiones derivadas que incorporen modificaciones en los procesos o registros de facturación deberán disponer de su propia declaración responsable, emitida y suscrita por el productor de dichas versiones.`,
            '3. Transparencia y verificación: El código fuente, la documentación técnica y el historial de versiones están disponibles en el repositorio oficial del proyecto.'
          ],
          bullets: [
            'Repositorio oficial: [URL del repositorio oficial]',
            'Licencia: GNU Affero General Public License versión 3 (AGPL-3.0)',
            'Identificador del código fuente de la versión: [Hash del commit de publicación]',
            'Contacto del productor: [Correo electrónico de contacto]'
          ]
        }
      ]
    };

    const aviso = {
      id: 'aviso',
      filename: `Aviso_Responsabilidad_VetElRocho_v${ver.replace(/[^\w.-]/g, '_')}.pdf`,
      shortTitle: 'Aviso de exención y limitación de responsabilidad',
      title: 'AVISO DE EXENCIÓN Y LIMITACIÓN DE RESPONSABILIDAD',
      subtitle: `VetElRocho · Versión ${ver} · Licencia GNU AGPL-3.0`,
      sections: [
        {
          heading: '1. Naturaleza del software',
          paragraphs: [
            'Esta aplicación es un proyecto de software libre distribuido bajo licencia GNU Affero General Public License versión 3 (AGPL-3.0).'
          ]
        },
        {
          heading: '2. Ausencia de garantía',
          paragraphs: [
            'La aplicación se proporciona tal como está, sin garantías expresas o implícitas, en la medida permitida por la legislación vigente.',
            'Aunque se han realizado esfuerzos para asegurar su correcto funcionamiento, no se garantiza la ausencia de errores, defectos, interrupciones, vulnerabilidades o imprecisiones en sus cálculos y resultados.'
          ]
        },
        {
          heading: '3. Uso profesional',
          paragraphs: [
            'La aplicación constituye una herramienta de apoyo a la gestión de centros veterinarios y no sustituye el criterio profesional de los veterinarios ni el asesoramiento fiscal, contable o jurídico especializado.',
            'Se recomienda verificar los resultados de los cálculos automáticos, especialmente aquellos relacionados con:'
          ],
          bullets: [
            'Dosificaciones y tratamientos farmacológicos.',
            'Procedimientos clínicos y diagnósticos.',
            'Facturación, impuestos y contabilidad.',
            'Gestión de medicamentos y obligaciones administrativas.'
          ]
        },
        {
          heading: '4. Limitación de responsabilidad',
          paragraphs: [
            'En la medida permitida por la legislación aplicable, los autores, desarrolladores y colaboradores del proyecto no serán responsables de los daños o perjuicios derivados de errores de funcionamiento, cálculos incorrectos, pérdida de información, interrupciones del servicio, configuraciones inadecuadas o modificaciones realizadas por terceros.'
          ]
        },
        {
          heading: '5. Seguridad y conservación de los datos',
          paragraphs: [
            'Corresponde al usuario adoptar las medidas de seguridad, realizar copias de seguridad periódicas, mantener actualizado el software y gestionar adecuadamente los permisos de acceso a la información.'
          ]
        },
        {
          heading: '6. Cumplimiento normativo',
          paragraphs: [
            'El presente aviso no sustituye, modifica ni limita las obligaciones y responsabilidades legalmente exigibles al productor del software, incluidas las derivadas de la declaración responsable del sistema informático de facturación y de la normativa VERI*FACTU.'
          ]
        }
      ]
    };

    return { declaracion, aviso };
  }

  return legalDocs;
}
