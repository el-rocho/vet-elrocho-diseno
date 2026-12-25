# Guía de uso: Primer arranque, usuarios y acceso seguro

Esta guía explica, paso a paso y en lenguaje sencillo, cómo preparar el acceso de **VetElRocho** el primer día (creando la cuenta del **Administrador principal**) y cómo dar acceso después al resto del equipo de la clínica, configurar sus permisos y trabajar cómodamente en ordenadores compartidos.

> **Idea clave:** Tener una cuenta propia para cada persona del equipo tiene dos ventajas inmediatas: cada compañero ve **un menú más limpio** solo con las pantallas que necesita en su puesto, y todos los registros importantes (citas, consultas, recetas, cobros o cierres de caja) quedan firmados con quién los hizo.

---

## 1. Primer arranque: configurar el Administrador principal

Cuando instalas **VetElRocho** por primera vez y todavía no existe ningún usuario configurado, la aplicación te recibe automáticamente con la pantalla **Configurar administrador principal**.

![Pantalla de primer arranque para crear la cuenta del Administrador principal](Anexos/guia-usuarios-inicio-sesion-01-primer-arranque-admin.png)

### Paso a paso
1. **Usuario del administrador principal:** viene relleno con `administrador`, pero puedes cambiarlo por el nombre que prefieras.
2. **Contraseña inicial (mínimo 12 caracteres):** elige una contraseña larga pero fácil de recordar. Un truco muy cómodo y seguro es juntar 3 palabras cotidianas con un número (por ejemplo, `perro-siesta-clinica26`). No hace falta inventar símbolos imposibles.
3. **Confirmar contraseña:** escríbela de nuevo para evitar errores al teclear. Si quieres comprobar lo que has escrito, marca **Mostrar contraseñas**.
4. **Activar doble factor (2FA) ahora:** viene marcada por defecto porque **es muy recomendable en cuentas de Administrador**, ya que esta cuenta tiene control total sobre la clínica, los datos fiscales y los accesos del equipo. *(Si prefieres hacerlo más tarde, puedes desmarcarla y activarla después en «Mi seguridad»).*
5. Pulsa **Crear cuenta y entrar**.

> **¿Qué tiene de especial el Administrador principal?**
> Es una cuenta permanente de la clínica, independiente de la lista de empleados. Aunque algún día cambie el personal o alguien se dé de baja, esta cuenta **nunca se puede borrar ni desactivar**, para que la clínica jamás pierda el control de la aplicación.

### Si dejaste activado el doble factor (2FA)
El doble factor funciona igual que en la aplicación de tu banco: además de la contraseña, pide un código temporal de 6 números que cambia cada 30 segundos en tu móvil.

![Configuración del doble factor escaneando el código QR con el móvil](Anexos/guia-usuarios-inicio-sesion-02-primer-arranque-2fa-qr.png)

1. Abre en tu móvil una aplicación autenticadora gratuita (como *Google Authenticator*, *Microsoft Authenticator* o *Aegis*).
2. Pulsa **Añadir cuenta → Escanear código QR** y apunta la cámara al código que aparece en pantalla.
3. Escribe el **código de 6 dígitos** que te muestra el móvil y pulsa **Activar y continuar**.

A continuación aparecerán tus **códigos de recuperación**:

![Códigos de recuperación de un solo uso para emergencias](Anexos/guia-usuarios-inicio-sesion-03-codigos-recuperacion.png)

- **Guárdalos en un lugar seguro** (por ejemplo, impresos en la carpeta de dirección o en un gestor de contraseñas).
- Son tu «llave de repuesto» por si algún día pierdes o cambias el móvil. Cada código sirve una sola vez y solo se muestran en este momento.
- Pulsa **He guardado mis códigos · Entrar** y accederás directamente a la puesta en marcha de la clínica.

---

## 2. Dar acceso al resto del equipo

Para que un compañero pueda entrar en VetElRocho, primero debe estar dado de alta en **Más opciones → Equipo → Personal** (con su correo electrónico y, si es veterinario, su número de colegiado).

Después, entra en **Más opciones → Configuración → Usuarios**:

![Listado de usuarios y ficha de configuración de acceso](Anexos/guia-usuarios-inicio-sesion-04-panel-usuarios-y-ficha.png)

### Los 6 niveles de acceso listos para usar

No hace falta configurar pantalla por pantalla para cada persona. VetElRocho incluye **6 niveles** ya pensados para el día a día de una clínica veterinaria:

| Nivel de acceso | Pensado para… | Qué puede hacer por defecto | Qué NO ve ni puede tocar |
|---|---|---|---|
| **Administrador** | Dirección / Titular de la clínica | Acceso completo a toda la clínica, finanzas, conexiones oficiales y usuarios. | *(Acceso total protegido)* |
| **Veterinario** | Veterinarios clínicos | Agenda, clientes, mascotas, historial clínico, consultas, hospitalización, lotes, medicamentos, emitir recetas, presupuestos y cobros. | Gastos, proveedores, caja, impuestos AEAT, equipo y configuración técnica. |
| **Auxiliar veterinario** | ATV / Auxiliares de clínica | Agenda, clientes, mascotas, hospitalización, apoyo en consultas y lotes, ventas y control/recuento de stock. | Emitir recetas, descuentos manuales, facturación global, caja, gastos e impuestos. |
| **Administrativo** | Gestión contable y oficina | Facturación completa (incl. rectificativas y recapitulativas), caja, gastos, proveedores, stock, equipo, avisos e informes AEAT. | Historiales clínicos, actos médicos, recetas y configuración técnica del sistema. |
| **Recepción** | Mostrador y atención al público | Agenda, clientes, ficha básica de mascotas, ventas, peluquería, presupuestos, **facturas diarias** y **arqueo/cierre de caja**. | Historial clínico médico, rectificativas, gastos, proveedores, informes AEAT y configuración. |
| **Peluquero** | Peluquería canina y felina | Entra directo en **Peluquería**, ve sus citas y tareas, y consulta datos básicos de mascotas (raza, carácter, notas) y teléfonos para avisar de recogida. | Actos médicos, historial clínico, medicamentos, facturación, caja, gastos y configuración. |

### Cómo autorizar a un empleado paso a paso
1. Haz clic sobre el empleado en la lista de la izquierda (por ejemplo, *Sergio Martín*, que aparece como *Sin acceso*).
2. En la ficha de la derecha, elige su **Nivel de acceso** (por ejemplo, *Auxiliar veterinario* o *Recepción*).
3. Elige su **Pantalla inicial al entrar** (lo más sencillo es dejar **Automática**: el peluquero entra directamente en *Peluquería* y el resto en *Agenda*).
4. Marca la casilla **Autorizar acceso a la aplicación**. *(Si eliges nivel **Administrador**, el programa te sugiere automáticamente marcar **Exigir doble factor (2FA)**).*
5. Pulsa **Guardar acceso**.

### El código de primer acceso (para empleados nuevos)
Como ese empleado todavía no tiene contraseña creada, al pulsar **Guardar acceso** aparecerá automáticamente una ventana con un **Código de primer acceso** de un solo uso (por ejemplo, `ACT-7K4M-9P2Q`):

![Ventana con el código temporal de primer acceso para entregar al empleado](Anexos/guia-usuarios-inicio-sesion-05-codigo-primer-acceso.png)

- Pulsa **Copiar** o anótalo para entregárselo en mano a tu compañero.
- En la lista de usuarios verás que su estado pasa a **Pendiente activar** hasta que entre por primera vez.
- **¿Qué tiene que hacer tu compañero su primer día?** En la pantalla de **Iniciar sesión** selecciona su cuenta (marcada como **Primer acceso**), introduce ese código temporal y el programa le guiará inmediatamente para crear su propia contraseña personal de al menos 12 caracteres (y su doble factor, si es obligatorio). Nadie más conocerá su contraseña.

---

## 3. Adaptar los permisos a la forma de trabajar de tu clínica

Cada clínica es un mundo. Por eso el administrador puede ajustar los permisos de dos maneras muy sencillas, sin complicaciones técnicas:

### Opción A — Hacer una excepción solo para una persona
Imagina que tu peluquera (*Paula Serrano*) también cobra sus propios servicios o vende champús en tienda, pero no quieres cambiarle el nivel ni darle acceso a toda la caja.

1. En **Configuración → Usuarios**, selecciona a esa persona.
2. En el panel derecho, pulsa **Configurar permisos de este usuario**.
3. Se abrirá una ventana en dos columnas: a la izquierda los **Menús y pantallas visibles** y a la derecha las **Acciones sensibles** (cobrar, aplicar descuentos, emitir facturas, cerrar caja, eliminar registros, etc.).
4. Marca o desmarca solo las casillas que necesites (las que cambies aparecerán señaladas como **Ajustado**) y pulsa **Guardar permisos**.

![Ventana para personalizar permisos concretos de un empleado](Anexos/guia-usuarios-inicio-sesion-06-permisos-por-usuario.png)

> **¿Quieres deshacer los cambios?** En la tabla verás una etiqueta **Personalizado** junto al nivel de ese empleado. Si algún día quieres que vuelva a tener exactamente los permisos de su nivel, entra de nuevo y pulsa **Restaurar plantilla**.

### Opción B — Cambiar la plantilla de todo un nivel
Si quieres que **todos** los usuarios de un mismo nivel trabajen con unas reglas concretas en tu clínica (por ejemplo, que *Recepción* también pueda aplicar descuentos manuales, o que *Auxiliar veterinario* no vea *Ventas*):

1. Pulsa la pestaña superior **Niveles y permisos**.
2. Selecciona a la izquierda el nivel que quieres editar (por ejemplo, **Recepción**).
3. Marca o desmarca los menús y acciones que desees y pulsa **Guardar plantilla**.

![Editor de plantillas de los 6 niveles de acceso](Anexos/guia-usuarios-inicio-sesion-07-niveles-y-permisos.png)

Los cambios se aplican automáticamente a todos los empleados de ese nivel que no tengan permisos personalizados. Si alguna vez te lías, el botón **Restaurar recomendados** devuelve ese nivel a su configuración original en un clic.

---

## 4. Ordenadores compartidos: bloqueo rápido y PIN personal

En recepción o en consulta es muy habitual que varias personas compartan el mismo ordenador durante el día. Escribir una contraseña larga de 12 caracteres cada vez que te levantas de la mesa resulta pesado, pero dejar la pantalla abierta con la sesión de otro compañero es un riesgo.

Para resolverlo de forma cómoda y segura, VetElRocho combina el **bloqueo rápido (`Ctrl + Shift + L`)** con un **PIN personal de 4 a 6 dígitos**.

### Paso 1 — Activar o desactivar el PIN en la clínica (Administrador)
En **Configuración → Usuarios**, pulsa el botón **Puesto compartido** (arriba a la derecha). Desde esa ventana puedes activar o desactivar el uso de PIN rápido en toda la clínica:

![Ventana de política de acceso y puesto compartido](Anexos/guia-usuarios-inicio-sesion-08-politica-puesto-compartido.png)

### Paso 2 — Cada empleado configura su propio PIN en «Mi seguridad»
Cada persona elige su propio PIN secreto (ni siquiera el administrador puede verlo):

1. Pulsa sobre tu **nombre arriba a la derecha** y elige **Mi seguridad** *(o el botón **Mi seguridad** si estás en Usuarios)*.
2. En la línea **PIN puesto compartido**, pulsa **Configurar** (o **Cambiar**).
3. Escribe un número de **4 a 6 dígitos** que no sea obvio *(el programa rechaza combinaciones demasiado fáciles como `0000`, `1111` o `1234`)*, confírmalo y pulsa **Guardar PIN**.

![Tarjeta Mi seguridad configurando el PIN personal de puesto compartido](Anexos/guia-usuarios-inicio-sesion-09-mi-seguridad-y-pin.png)

Desde esa misma tarjeta **Mi seguridad**, cualquier persona del equipo puede también cambiar su contraseña o activar/desactivar su doble factor (2FA).

### Paso 3 — Bloquear pantalla y cambiar de usuario en segundos
Cuando te levantes del ordenador del mostrador o la consulta:

- Pulsa en tu teclado **`Ctrl + Shift + L`** (o haz clic en tu nombre arriba a la derecha → **Bloquear pantalla**).
- La pantalla queda protegida al instante conservando el trabajo donde estabas.
- Al volver tú (o cuando se siente otro compañero), selecciona la cuenta en **Cuentas en este equipo** —las que tienen PIN muestran la etiqueta verde **`PIN`**—, introduce los 4–6 dígitos y pulsa **Desbloquear con PIN**:

![Pantalla bloqueada mostrando el conmutador de PIN rápido y Cuentas en este equipo](Anexos/guia-usuarios-inicio-sesion-10-inicio-sesion-y-bloqueo-pin.png)

> **Reglas de seguridad del PIN rápido (sin riesgos):**
> - Si alguien falla el PIN **3 veces seguidas**, el PIN se bloquea automáticamente y el programa exige la **contraseña completa**.
> - Al terminar la jornada, pulsa **Cerrar sesión** (en lugar de bloquear). Cuando se cierra sesión —o al entrar desde un ordenador nuevo—, **el PIN no está disponible**: siempre hay que entrar con la contraseña completa (y 2FA si está activado).

---

## 5. Qué ve cada usuario al trabajar en el día a día

Cada persona entra directamente en su pantalla de inicio y solo ve en el menú izquierdo las secciones que tiene permitidas. Por ejemplo, aquí ves cómo trabaja la peluquera: un menú muy limpio con solo 4 opciones, sin pantallas médicas ni contables que estorben, y arriba a la derecha su **menú de cuenta** para ir a **Mi seguridad**, **Bloquear pantalla** o **Cerrar sesión**.

![Vista adaptada del perfil Peluquero con el menú de cuenta abierto en la cabecera](Anexos/guia-usuarios-inicio-sesion-11-menu-cuenta-y-vista-filtrada.png)

---

## 6. Dudas y problemas habituales

| Situación | Qué debes hacer |
|---|---|
| **Un compañero ha olvidado su contraseña** | Un Administrador entra en **Configuración → Usuarios**, selecciona al empleado y pulsa **Restablecer contraseña**. En su próximo inicio de sesión, el empleado podrá crear una contraseña nueva. |
| **Un compañero perdió el móvil del doble factor (2FA)** | Primero comprueba su identidad. Si no tiene a mano sus códigos de recuperación, un Administrador pulsa **Restablecer doble factor** en su ficha. Al entrar de nuevo, el programa le pedirá vincular su nuevo móvil con un código QR nuevo. |
| **Un compañero olvidó su PIN de puesto compartido** | Puede entrar pulsando la pestaña **Contraseña completa** y cambiar su PIN en **Mi seguridad**, o bien un Administrador puede pulsar **Restablecer PIN** en su ficha. |
| **Se perdió el código de primer acceso de un empleado nuevo** | En **Configuración → Usuarios**, selecciona al empleado (aparece como *Pendiente activar*) y pulsa **Generar nuevo código de primer acceso**. |
| **Un empleado deja de trabajar en la clínica** | Ve a **Equipo → Personal** y dale de **baja** (no hace falta borrarlo, así conservas el historial de citas y visitas). Su acceso a VetElRocho queda bloqueado automáticamente. |
| **Aparece un aviso de «Acceso restringido»** | Ocurre si intentas abrir un enlace directo a una pantalla para la que tu perfil no tiene permiso. Pulsa **Ir a mi pantalla inicial** o pide al administrador que te active ese permiso si lo necesitas en tu puesto. |
