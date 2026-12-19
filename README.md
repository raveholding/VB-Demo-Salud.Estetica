# Mi Barbería · Barbería y estética · Sistema VB (demo)

Demo de evaluación del **Sistema Vincular Business V26.65** (la misma base que Almacén RAVE, esqueleto V27.2) con la **capa de barbería** de Mi Barbería (Salta Capital, sucursales Centro y Norte).
Un solo archivo (`index.html`): página pública adelante y panel del equipo en `#acceso`.

**Demo en línea:** https://raveholding.github.io/VB-Demo-Salud.Estetica/

- Página pública con turnero: `/`
- Acceso del equipo: `/#acceso`

| Usuario | Rol | PIN | Qué ve |
|---|---|---|---|
| Administrador | Dueño | 1111 | Todo, las dos sucursales (Resumen, RR. HH., liquidaciones, modelos de trabajo, configuración) |
| Julián Ferreyra | Encargado · Centro | 2222 | Su sucursal: hoy en el local, agenda, caja, barberos y liquidación, ranking, stock, campañas |
| Lucas Medina | Encargado · Norte | 3333 | Ídem, sucursal Norte |
| Tomás Gutiérrez | Barbero · Centro | 4444 | Su agenda, Vender, Club y **Mis números** |
| Recepción Centro · Micaela | Caja | 0000 | Hoy en el local, agenda, caja, Club y campañas de Centro |
| Recepción Norte · Rocío | Caja | 5555 | Ídem, Norte |
| Portal del empleado | Empleado | 7777 | Fichaje, recibos, licencias |

**Es una demo.** Servicios, precios, barberos, clientes, turnos y ventas son de ejemplo y se guardan sólo en el navegador de quien la prueba (*Configuración → Restablecer datos de demostración* vuelve al inicio). La factura ARCA es de demostración (sin validez fiscal).


## V27.46 · cobros, legales de la web y venta fraccionada (30/11/2026)
- **Vender fraccionado:** en Vender, cada renglón tiene «✂️ Fraccionar»: ¼, ½, ¾, otra fracción, por importe ($) o unidades sueltas del envase (cigarrillos, huevos, caramelos); el precio y el stock se descuentan en proporción.
- **Aviso de transferencias:** cuando una venta o cobro entra por transferencia o QR, el sistema confirma **por voz** y con **notificación** que la plata ya impactó (botón «💸 Cobros» con el historial, voz y notificaciones activables y «Simular transferencia»). En la demo la acreditación es simulada; en el sistema del cliente se conecta con su cuenta de Mercado Pago u otra billetera.
- **Pie de la web:** razón social, CUIT, condición frente al IVA, domicilio y contacto, con el **QR de Data Fiscal (F. 960/D de ARCA)** y el **botón de arrepentimiento** (Res. 424/2020): sin registrarse, entrega un código de identificación al instante y el pedido aparece en «💸 Cobros → Arrepentimientos». Los datos fiscales son de ejemplo.
- Módulo común en `fuente/comercio/vb_comercio.js` con la configuración `fuente/comercio/vb_comercio_cfg.js`; se aplica con `python3 fuente/comercio/vb_comercio.py index.html` (incluido en el armado).

## V27.45 · estética Vincular Business (29/11/2026)
- **Barra lateral nueva** en secciones claras y con íconos de color: Resumen · Agenda y turnos · Ventas y caja · Clientes y fidelidad · Servicios y stock · Equipo · Turnero y web · Sistema. Sin duplicados.
- **«¿Qué querés hacer?»** arriba del Resumen: botones grandes para Vender, Nuevo turno, Hoy en el local, Agenda, Caja, Fichas, Club.
- **Cajas cerradas completas**: un corte Z sellado por día y por sucursal con medios de pago, retiros, pagos y diferencias de arqueo.
- **Seña del turno online:** al reservar en el turnero, los servicios largos piden la seña (20 %) con **Mercado Pago** (confirma el turno al instante) o **transferencia** (alias y CBU para copiar y comprobante por WhatsApp), o «pagar después» (queda a confirmar). La seña aparece en Fichas → Señas con su medio y número de operación. En la demo el pago es simulado.
- Si se abre un **domingo** (local cerrado), la agenda muestra directamente el lunes y la sala de espera lo avisa.

## Qué cambió respecto de la versión anterior
La demo anterior era una aplicación aparte. Ahora corre **sobre el Sistema VB completo y actualizado**, así que suma todo lo nuevo del núcleo:
- **Diseño V27.2:** barra lateral por secciones con **Vender POS [F1]**, búsqueda global **Ctrl + K**, campana de avisos, avisos con número en el menú, **tema claro/oscuro**, panel «Hoy» en el Resumen y ayuda de una línea en cada pantalla.
- **Gestión de caja completa y multisucursal:** una caja por sucursal (Centro y Norte) más la caja principal del dueño, tablero del turno, pagos mixtos, vuelto, Fiado / Cuenta corriente, recargos por medio de pago, Corte X / Corte Z sellados, historial verificable y traspasos entre cajas.
- **Club Mi Barbería completo:** sellos (cada visita cobrada suma uno, 10 = corte gratis; los productos no suman), niveles por consumo, cumpleaños, monedero, gift cards, cupones (PRIMERA10, VUELVE15, CUMPLE20) y la membresía **Pase Mi Barbería**.
- **Recursos Humanos:** legajos de los 11 integrantes, fichaje por PIN, QR, NFC y geocerca, turnos de lunes a sábado (domingo cerrado), licencias con aprobación, documentos, reclutamiento, portal del empleado.
- **Atención al cliente** (CRM), **compras y proveedores** con cuenta corriente, presupuestos, mermas, importar/exportar y auditoría encadenada.

## Lo propio de la barbería (sección «Barbería»)
- **Hoy en el local:** las sillas en vivo (atendiendo, libre, próximo turno), **Llegó → Empezar → Cobrar** y la **cola de espera** para clientes sin turno.
- **Agenda de turnos:** grilla por día, sucursal y barbero, con estados (a confirmar, confirmado, en el local, atendiendo, atendido, no vino, cancelado), confirmación y recordatorio por WhatsApp, Google Calendar, reprogramación y control de superposición.
- **Turnero web en 4 pasos** (servicios → sucursal y barbero → día y horario libre → datos): el turno entra solo a la agenda como *a confirmar*.
- **Cobro en Vender:** el turno pasa a Vender con sus servicios, la propina y el socio; entra en la caja de la sucursal, guarda quién atendió, deja el turno atendido y suma el sello.
- **Barberos y liquidación:** alquiler de silla (monto fijo mensual) o comisión por corte (% configurable sólo por el administrador); propinas 100 % al barbero, productos 100 % a Mi Barbería; liquidación con pago desde la caja y exportación a Excel.
- **Ranking y trazabilidad:** servicios, facturación, aporte a Mi Barbería, ticket promedio, clientes que vuelven, servicios más pedidos y Centro vs. Norte.
- **Stock por sucursal:** cada venta descuenta de la sucursal que cobró; transferencias, conteos, ingresos e historial; pedido de reposición por proveedor por WhatsApp.
- **Campañas por WhatsApp** que se arman solas: recordatorio de mañana, recuperar inactivos, cumpleaños, a un sello del premio, segunda visita y pedir reseña (sólo a quienes aceptaron mensajes).
- **Página pública:** servicios, equipo, productos con disponibilidad por sucursal (pedido por WhatsApp para retirar), Club Mi Barbería (alta y tarjeta) y sucursales con «Cómo llegar».

## Recorrido sugerido
1. Abrí la página pública y **reservá un turno** con un barbero de Norte.
2. Ingresá como **Recepción Norte (5555)**: el turno aparece en la agenda como *a confirmar*; confirmalo por WhatsApp.
3. En **Hoy en el local** tocá **Cobrar** en una silla ocupada: sumá propina, agregá una pomada en Vender y cobrá con F12.
4. Mirá **Gestión de caja** (Corte X / Z), **Barberos y liquidación**, **Ranking** y **Stock por sucursal**.
5. Ingresá como **Tomás (4444)** para ver la agenda y los números de un barbero.

## Tienda online en la página pública (2026-11-17)

- Chat **«Escribinos»** y **«Mi cuenta»** (contacto por WhatsApp, cómo llegar, redes e instalar la app en el celular), con el mismo kit que la tienda de Almacén RAVE (`fuente/capa-barberia/vb-kit.js`).
- Productos: además de retirar en la sucursal, **envío a domicilio** con la dirección en el pedido de WhatsApp (el costo del envío lo confirma el local).
- Prueba: `fuente/capa-barberia/pruebas/kit1.py <index.html>`.

## Cómo se compila
`fuente/` es la fuente del Sistema VB (Almacén RAVE, V26.65) con la capa ya aplicada. La capa está en `fuente/capa-barberia/` (`patch_bc.py`, `p11-barber.js`, `p11-pub-barber.html`, `bc_brand.py`); para aplicarla a una fuente nueva: `python3 capa-barberia/patch_bc.py <fuente>`.

```
cd fuente && python3 build.py barber ../index.html
```
Prueba en navegador real: `fuente/capa-barberia/pruebas/bc1.py`.

Límites honestos: el aislamiento de datos por sucursal en el servidor está pendiente (en la demo cada usuario ve su sucursal en las pantallas de barbería); textos legales son plantillas [VERIFICAR]; periféricos y NFC sin probar con equipos reales; ARCA real necesita el certificado del comercio.

Desarrollado por **VINCULAR BUSINESS** · Celular (387) 4484132 · https://www.vincularbusiness.com.ar/ · vincularbusiness@gmail.com · *“Tu idea, en buenas manos.”*

## V27.47 · Escanear con el celular y sin control de edad
- **📷 Escanear** (botón flotante en el panel, en celular y tablet): lee códigos de barras (EAN, Code 128, etc.) y QR con la cámara y escribe el código en el campo que estabas usando (Vender, stock, ticket, patente, DNI, socio, cliente…) y lo confirma con Enter. Si no hay campo elegido usa el buscador de la pantalla. Linterna si el equipo la tiene y carga manual de respaldo. En Chrome/Android usa el lector del navegador; en iPhone carga un lector alternativo.
- **Sin verificación de edad ni horario de venta de alcohol** en la tienda online de las demos (queda solo en AlmacenRAVE). Se aplica en el armado (`vb_comercio.py`); para conservarla: `VB_EDAD=1`. La leyenda legal «Prohibida su venta a menores de 18 años» se mantiene donde hay bebidas alcohólicas (Ley 24.788).

## V27.49 · Botones flotantes ordenados
- Escanear 📷, Cobros 💸, «Cómo probar la demo» 💡 y el Asistente van en **una sola columna** abajo a la derecha, por encima de la barra inferior del celular y de la barra «Ver ticket y cobrar».
- En el celular son botones redondos de 44 px; se esconden mientras se desplaza la pantalla y mientras hay un diálogo abierto, y la página deja espacio abajo para que nada quede tapado. En compu el escáner aparece sólo en equipos táctiles.

## V27.49 · Vender más limpio
- **Renglón compacto:** nombre, cantidad con − y +, precio e importe en una línea; la categoría del renglón se oculta.
- **Fraccionar** aparece sólo en el renglón que estás editando, detrás del botón ✂️ (abierto si el renglón ya está fraccionado).
- **Compu:** el ticket es una columna fija; si hay muchos renglones se desplazan ellos y el **Total y «Cobrar» quedan siempre a la vista**.
- **Más acciones** (presupuesto, envío, ingreso y egreso de efectivo, pantalla del cliente, tickets en espera) plegadas debajo de «Cobrar».
- **Celular:** teclas F1–F12 y rubros en una fila deslizable, sin el texto de ayuda ni los avisos de impresora y lector, y barra «Ver ticket y cobrar» con el total.

## V27.49 · Mismo orden en todas las demos
- Al entrar al panel se abre **Resumen con «¿Qué querés hacer?»** (también en Centro de Salud y Gimnasio, que abrían en su tablero; el tablero sigue primero en su sección).
- El menú usa los mismos nombres: la web pública se llama **Tienda online**, **Carta online** (gastronomía), **Turnero online** (spa y salud) o **Web del gimnasio**; «Launch pad» pasa a **Primeros pasos**; la sección de clientes es **Clientes y fidelidad**; en Salud, **Gestión de caja** va primero en «Ventas y caja».

## V27.49 · Caja del día con movimiento y listas cómodas en el celular
- En la demo, la **caja abierta arranca a la mañana** y las ventas de ejemplo de hoy quedan dentro del turno, con un ingreso y un egreso de ejemplo: «Gestión de caja» muestra ventas, ticket promedio y efectivo esperado en lugar de ceros. Se hace una sola vez por juego de datos de ejemplo y nunca toca ventas reales.
- En el celular, las pestañas de categorías (Stock, Precios…) van en una fila deslizable en lugar de ocupar media pantalla.

## V27.49 · Productos sin foto con ícono
- En Vender, los productos que no tienen foto muestran un **ícono del producto sobre un color suave** (🧉 yerba, 🍷 vino, ⌚ reloj, 🧢 gorra…) en lugar del carrito gris. Si no hay ícono para ese producto, va la inicial. Es sólo visual: no cambia los datos.

## V27.59 · Fotos en el ticket y Apariencia (01/12/2026)
- En Vender, cada línea del ticket muestra la foto del producto (o su inicial si todavía no tiene foto).
- Configuración → Apariencia: Claro / Oscuro / Sistema con interruptores y «Tamaño de letra» Pequeña / Mediana / Grande (se guarda en cada equipo).

## V27.60 · Rediseño como las demás demos (01/12/2026)
- Mismo rediseño de pantallas que Almacén RAVE y el resto de las demos (Inventario, Caja, Mermas, tarjetas en el celular, ayudas plegadas) y Vender con «Más vendidos» y tarjetas con foto.
- Se agrega con `python3 tools/vb_diseno.py index.html`.

## Apariencia (01/12/2026)
- El botón de tema de arriba abre **Apariencia**: Claro / Oscuro / Sistema con interruptores y **Tamaño de letra** Pequeña / Mediana / Grande. Se guarda en cada equipo.

## V27.64 · estética final de Vincular Business (06/12/2026)
- Diseño negro y naranja como el Punto de Venta gratis y AlmacenRAVE; Configuración con secciones a la izquierda y filas con interruptores.
- **Funciones que se prenden y apagan** (Configuración → Funciones): cobros digitales, recargos y descuentos por medio de pago, fiado y cuenta corriente y huella.
- Plan VB Crecer; el asistente de voz e IA queda para VB Total.
- Se aplica con `python3 <AlmacenRAVE>/tools/demos/vb_final.py mayorista index.html` (idempotente).

## V27.74 · listas nuevas, Vender con cantidad y acceso por el logo (19/12/2026)
- **Listas** con el diseño nuevo de Vincular Business: «Filtrar», «Columnas» y «Fecha» al lado del buscador, paginado abajo (filas por página), columnas que se ocultan y se recuerdan, iniciales del nombre y botón de WhatsApp.
- **Vender:** se elige el artículo, el cursor pasa a la cantidad y con Enter vuelve a «Buscar». Con el lector de código suma 1 y sigue.
- **Periféricos y ticket:** «¿Qué querés configurar?» baja hasta la sección elegida e interruptores con su forma (balanza).
- **Para entrar al sistema:** doble clic en el logo de la web o «Acceso del equipo»; lo indica una franja chica abajo en la web (se puede cerrar). Sin claves: se elige el usuario.
- **Sin Centro Inteligente** en la demo (es del plan Pro y Total). «Menú y web» con Menú público y Legal.
- Se aplica sobre el `index.html` publicado con `python3 tools/vb_v2.py index.html` (kit en `tools/vb2_kit.js`, armado desde la fuente de AlmacenRAVE).
