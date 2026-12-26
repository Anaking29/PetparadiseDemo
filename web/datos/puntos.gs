/**
 * El programa que va adentro de la planilla de puntos (en Extensiones → Apps Script). Hace dos cosas:
 * - Cuando alguien carga un renglón, le pone la fecha y repone las fórmulas si se borraron.
 * - Le contesta a la página cuántos puntos tiene el DNI que le preguntan, y qué premios hay.
 *   A la página nunca le llega la lista de clientes ni lo que pagó cada uno.
 *
 * Los pasos para instalarlo están en web/README.md, en "Conectar la planilla de puntos".
 */

/** Se ejecuta una sola vez, al instalarlo. Es lo que pide el permiso de Google. */
function preparar() {
  const planilla = SpreadsheetApp.getActiveSpreadsheet();
  // Con la configuración de Argentina, 38.900 son treinta y ocho mil novecientos, y 5/1 es el 5 de enero.
  planilla.setSpreadsheetLocale('es_AR');
  planilla.setSpreadsheetTimeZone('America/Argentina/Buenos_Aires');
  // Cuando contesta a la página no hay ninguna planilla abierta: se busca por este código.
  PropertiesService.getScriptProperties().setProperty('planilla', planilla.getId());
  console.log(estado_());
}

/** Lo que se ve al abrir la dirección en el navegador: sirve para comprobar que quedó bien. */
function doGet() {
  let texto;
  try {
    texto = estado_();
  } catch (error) {
    texto = 'Todavía falta algo: ' + error.message;
  }
  return ContentService.createTextOutput(texto);
}

/** Le contesta a la página. Sin DNI, solo lo que es público: cuánto vale el punto y los premios. */
function doPost(e) {
  let respuesta;
  try {
    const planilla = abrir_();
    const dni = JSON.parse(e.postData.contents).dni;
    respuesta = { valor: valorDeHoy_(planilla), premios: leer_(planilla, 'Premios', 5) };
    if (dni) respuesta.puntos = puntosDe_(planilla, String(dni));
  } catch (error) {
    respuesta = { error: error.message };
  }
  return ContentService.createTextOutput(JSON.stringify(respuesta)).setMimeType(ContentService.MimeType.JSON);
}

/** Google la llama sola cada vez que alguien escribe en la planilla. */
function onEdit(e) {
  const hoja = e.range.getSheet();
  if (hoja.getName() !== 'Cargar puntos') return;
  const desde = Math.max(2, e.range.getRow());
  const cantidad = e.range.getLastRow() - desde + 1;
  if (cantidad < 1) return;

  // Columnas: DNI, Pagó, Premio | Puntos, Le quedan, Aviso | Fecha.
  const cargado = hoja.getRange(desde, 1, cantidad, 3).getValues();
  const fechas = hoja.getRange(desde, 7, cantidad, 1);
  const ahora = new Date();
  fechas.setValues(fechas.getValues().map(([fecha], i) => [cargado[i].join('') === '' ? '' : fecha || ahora]));

  // Si alguien borró una fórmula, o se terminaron los renglones preparados, se copian del renglón de al lado.
  const formulas = hoja.getRange(desde, 4, cantidad, 3).getFormulas();
  const completas = (fila) => fila.every((formula) => formula !== '');
  const faltan = formulas.flatMap((fila, i) => (completas(fila) ? [] : [desde + i])).slice(0, 100);
  if (faltan.length === 0) return;
  const modelo = [desde - 1, desde + cantidad].find(
    (fila) => fila >= 2 && fila <= hoja.getMaxRows() && completas(hoja.getRange(fila, 4, 1, 3).getFormulas()[0]),
  );
  if (!modelo) return;
  const { PASTE_FORMAT, PASTE_DATA_VALIDATION, PASTE_FORMULA } = SpreadsheetApp.CopyPasteType;
  for (const fila of faltan) {
    hoja.getRange(modelo, 1, 1, 7).copyTo(hoja.getRange(fila, 1, 1, 7), PASTE_FORMAT, false);
    hoja.getRange(modelo, 1, 1, 7).copyTo(hoja.getRange(fila, 1, 1, 7), PASTE_DATA_VALIDATION, false);
    hoja.getRange(modelo, 4, 1, 3).copyTo(hoja.getRange(fila, 4, 1, 3), PASTE_FORMULA, false);
  }
}

function abrir_() {
  const codigo = PropertiesService.getScriptProperties().getProperty('planilla');
  if (!codigo) throw new Error('en Apps Script, elegí la función preparar y tocá Ejecutar.');
  return SpreadsheetApp.openById(codigo);
}

/** Las primeras columnas de una pestaña, sin los renglones vacíos. El primero son los títulos. */
function leer_(planilla, pestana, columnas) {
  const hoja = planilla.getSheetByName(pestana);
  if (!hoja) throw new Error('la planilla no tiene la pestaña ' + pestana + '.');
  return hoja
    .getRange(1, 1, hoja.getLastRow(), columnas)
    .getValues()
    .filter((fila) => fila[0] !== '');
}

/** La suma de la columna Puntos en los renglones de ese DNI. */
function puntosDe_(planilla, dni) {
  let total = 0;
  for (const [numero, , , puntos] of leer_(planilla, 'Cargar puntos', 4)) {
    if (String(numero).replace(/\D/g, '') === dni && typeof puntos === 'number') total += puntos;
  }
  return Math.max(0, total);
}

/** Cada cuántos pesos se suma 1 punto hoy: el último renglón cuya fecha ya llegó. */
function valorDeHoy_(planilla) {
  const ahora = new Date();
  let valor = 0;
  for (const [desde, pesos] of leer_(planilla, 'Valor del punto', 2)) {
    if (typeof pesos !== 'number' || pesos <= 0) continue;
    if (!valor || new Date(desde) <= ahora) valor = pesos;
  }
  if (!valor) throw new Error('la pestaña Valor del punto está vacía.');
  return valor;
}

function estado_() {
  const planilla = abrir_();
  const premios = leer_(planilla, 'Premios', 5).slice(1).filter((fila) => fila[4] !== 'No').length;
  return `La planilla de puntos anda bien: 1 punto cada $${valorDeHoy_(planilla)} y ${premios} premios para canjear.`;
}
