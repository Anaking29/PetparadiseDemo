/**
 * El programa que trae a esta planilla los precios de la lista del local (el Excel "Lista de precios automatica"). Va
 * adentro de la planilla de la página, en Extensiones → Apps Script.
 *
 * Ese Excel tiene los costos y las ganancias, así que no se comparte con nadie: queda en una carpeta privada de Google
 * Drive. Cada 5 minutos el programa se fija si hay una lista nueva. Si hay, lee de la hoja "Lista ordenada" el nombre y
 * el precio de venta, y nada más, y cambia la columna Precio de los productos que tienen completo "Nombre en la lista".
 * Lo que no pudo cambiar lo anota en la pestaña "Avisos de la lista".
 *
 * Los pasos para instalarlo están en web/README.md, en "Conectar la lista de precios".
 *
 * @OnlyCurrentDoc
 */

/** El enlace de la carpeta de Drive donde se guarda el Excel. Si tiene varios, vale el último que se guardó. */
const CARPETA = 'Pegá acá el enlace de la carpeta';

const HOJA_DE_LA_LISTA = 'Lista ordenada';
const AVISOS = 'Avisos de la lista';

/** Si un precio pasa a más del doble o a menos de la mitad, lo más probable es que la lista tenga un error. */
const SALTO = 2;
/** El precio más bajo que acepta la página (MIN_AMOUNT, en web/src/lib/planilla.ts). */
const MINIMO = 500;

/** Se ejecuta una sola vez, al instalarlo. Es lo que pide el permiso de Google. */
function preparar() {
  // Los números, como se escriben acá: 53.300 son cincuenta y tres mil trescientos.
  SpreadsheetApp.getActiveSpreadsheet().setSpreadsheetLocale('es_AR');
  console.log(actualizar_());
  for (const reloj of ScriptApp.getProjectTriggers()) ScriptApp.deleteTrigger(reloj);
  ScriptApp.newTrigger('revisar').timeBased().everyMinutes(5).create();
}

/** Google la llama sola cada 5 minutos. Con la misma lista de la última vez, no hace nada. */
function revisar() {
  if (marca_(ultimaLista_()) !== PropertiesService.getDocumentProperties().getProperty('lista')) actualizar_();
}

/** El menú que aparece arriba al abrir la planilla. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Lista de precios').addItem('Traer los precios ahora', 'traerPrecios').addToUi();
}

function traerPrecios() {
  let texto;
  try {
    texto = actualizar_();
  } catch (error) {
    texto = error.message;
  }
  SpreadsheetApp.getActiveSpreadsheet().toast(texto, 'Lista de precios', 20);
}

/** Pasa los precios de la última lista a la planilla. Devuelve un resumen. */
function actualizar_() {
  // Que no corra dos veces a la vez, por el menú y por el reloj.
  const turno = LockService.getDocumentLock();
  turno.waitLock(60000);
  try {
    const planilla = SpreadsheetApp.getActiveSpreadsheet();
    const archivo = ultimaLista_();
    const excel = archivo.getBlob();
    const lista = `${archivo.getName()}, guardada el ${fecha_(archivo.getLastUpdated())}`;

    let precios;
    try {
      precios = leerLista_(excel);
    } catch (error) {
      const problema = `No pude leer la última lista (${lista}): ${error.message} Siguen los precios de antes.`;
      anotar_(planilla, [problema, '', ''], []);
      // Con la misma lista daría siempre el mismo error: se vuelve a leer cuando la guarden de nuevo.
      PropertiesService.getDocumentProperties().setProperty('lista', marca_(archivo));
      throw new Error(problema);
    }

    const { siguen, cambiados, avisos } = pasarPrecios_(planilla.getSheetByName('Productos'), precios);
    const cambios = cambiados === 1 ? 'cambió 1 precio' : `cambiaron ${cambiados} precios`;
    anotar_(
      planilla,
      [
        `Última lista: ${lista}.`,
        `${siguen} productos de la página siguen la lista. La última vez, el ${fecha_(new Date())}, ${cambios}.`,
        avisos.length === 0 ? 'No hay avisos.' : `Avisos: ${avisos.length}.`,
      ],
      avisos,
    );
    PropertiesService.getDocumentProperties().setProperty('lista', marca_(archivo));
    const hay = avisos.length === 1 ? 'Hay 1 aviso' : `Hay ${avisos.length} avisos`;
    return `Listo: ${cambios}. ${avisos.length === 0 ? 'No hay avisos.' : `${hay} en la pestaña ${AVISOS}.`}`;
  } finally {
    turno.releaseLock();
  }
}

/** Cambia la columna Precio de los productos que siguen la lista. */
function pasarPrecios_(hoja, precios) {
  if (!hoja) throw new Error('No encuentro la pestaña Productos.');
  const [titulos, ...filas] = hoja.getDataRange().getValues();
  const claves = titulos.map(clave_);
  const columna = (titulo) => {
    const numero = claves.indexOf(clave_(titulo));
    if (numero === -1) throw new Error(`A la pestaña Productos le falta la columna ${titulo}.`);
    return numero;
  };
  const [codigo, nombre, precio, enLista, bulto, promo, hasta, publicar] = [
    'Código', 'Nombre', 'Precio', 'Nombre en la lista', 'Unidades por bulto', 'Precio promo', 'Promo hasta', 'Publicar',
  ].map(columna);

  let siguen = 0;
  let cambiados = 0;
  const avisos = [];
  filas.forEach((fila, numero) => {
    if (!clave_(fila[enLista])) return;
    const oculto = clave_(fila[publicar]) === 'no';
    if (!oculto) siguen++;
    const avisar = (problema, nuevo = '') => {
      if (!oculto) avisos.push([fila[codigo], fila[nombre], fila[enLista], fila[precio], nuevo, problema]);
    };

    const encontrados = precios.get(clave_(fila[enLista]));
    if (!encontrados) return avisar('No está en la lista con ese nombre. Si en la lista se llama distinto, corregí Nombre en la lista.');
    const unidades = Number(fila[bulto]) || 1;
    const porUnidad = (valor) => (unidades === 1 ? Math.round(valor) : Math.round(valor / unidades / 100) * 100);
    const opciones = [...new Set(encontrados.filter((valor) => valor !== null).map(porUnidad))];
    if (opciones.length === 0) return avisar('En la lista está sin precio (en falta). Sigue el que tenía.');
    const actual = fila[precio];
    if (opciones.includes(actual)) return;
    if (opciones.length > 1) {
      return avisar('Está más de una vez en la lista, con precios distintos. Escribí en la columna Precio el que corresponde.', opciones.join(' o '));
    }

    const nuevo = opciones[0];
    if (nuevo < MINIMO) return avisar('El precio de la lista es demasiado bajo. Sigue el que tenía.', nuevo);
    if (actual > 0 && (nuevo > actual * SALTO || nuevo < actual / SALTO)) {
      return avisar('Es mucha diferencia, puede haber un error en la lista. Si está bien, escribilo en la columna Precio.', nuevo);
    }
    hoja.getRange(numero + 2, precio + 1).setValue(nuevo);
    cambiados++;
    if (fila[promo] !== '' && !termino_(fila[hasta])) {
      avisar(`El precio cambió a ${nuevo} y tiene una promo a ${fila[promo]}. Fijate si la promo sigue bien.`, nuevo);
    }
  });
  return { siguen, cambiados, avisos };
}

/** Completa la pestaña de avisos: tres renglones arriba y, desde el 7, un producto por renglón. */
function anotar_(planilla, renglones, avisos) {
  const hoja = planilla.getSheetByName(AVISOS) || planilla.insertSheet(AVISOS);
  hoja.getRange(2, 1, 3, 1).setValues(renglones.map((texto) => [texto]));
  const titulos = ['Código', 'Producto', 'Nombre en la lista', 'Precio que tenía', 'Precio en la lista', 'Qué pasa'];
  hoja.getRange(6, 1, 1, titulos.length).setValues([titulos]);
  const usados = hoja.getLastRow() - 6;
  if (usados > 0) hoja.getRange(7, 1, usados, titulos.length).clearContent();
  if (avisos.length > 0) hoja.getRange(7, 1, avisos.length, titulos.length).setValues(avisos);
}

function ultimaLista_() {
  const codigo = CARPETA.match(/[\w-]{25,}/);
  if (!codigo) throw new Error('En el programa falta el enlace de la carpeta donde está la lista de precios (CARPETA).');
  const archivos = DriveApp.getFolderById(codigo[0]).getFilesByType(MimeType.MICROSOFT_EXCEL);
  let ultima = null;
  while (archivos.hasNext()) {
    const archivo = archivos.next();
    if (archivo.isTrashed()) continue;
    if (!ultima || archivo.getLastUpdated() > ultima.getLastUpdated()) ultima = archivo;
  }
  if (!ultima) throw new Error('En la carpeta de la lista de precios no hay ningún Excel.');
  return ultima;
}

/** Cambia cada vez que se guarda el Excel. */
function marca_(archivo) {
  return `${archivo.getId()} ${archivo.getLastUpdated().getTime()}`;
}

/**
 * Los precios de venta de la lista: para cada producto (por la clave de su nombre), sus precios distintos. Casi siempre
 * es uno solo; null si está sin precio. Un .xlsx es un .zip con un archivo de texto por hoja: se lee directo de ahí,
 * porque al abrirlo Google rehace las fórmulas y algunas no las tiene.
 */
function leerLista_(excel) {
  let partes;
  try {
    partes = Utilities.unzip(excel.setContentType('application/zip'));
  } catch (error) {
    throw new Error('no se puede abrir. Fijate que sea el Excel y que no tenga contraseña.');
  }
  const leer = (ruta) => {
    const parte = partes.find((una) => una.getName() === ruta);
    return parte ? parte.getDataAsString('UTF-8') : '';
  };
  const etiquetas = (xml, nombre) => (xml.match(new RegExp(`<${nombre} [^>]*>`, 'g')) || []);

  const hoja = etiquetas(leer('xl/workbook.xml'), 'sheet').find((una) => clave_(dato_(una, 'name')) === clave_(HOJA_DE_LA_LISTA));
  if (!hoja) throw new Error(`no tiene la hoja ${HOJA_DE_LA_LISTA}.`);
  const enlace = etiquetas(leer('xl/_rels/workbook.xml.rels'), 'Relationship').find((uno) => dato_(uno, 'Id') === dato_(hoja, 'r:id'));
  const contenido = leer(dato_(enlace, 'Target').replace(/^\/?(xl\/)?/, 'xl/'));
  // Los textos que se repiten van en una lista aparte, y las celdas dicen cuál es.
  const textos = [...leer('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map(([, uno]) => texto_(uno || ''));

  const filas = [...contenido.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)].map(([, fila]) => {
    const celdas = {};
    for (const [, datos, adentro = ''] of fila.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const tipo = dato_(datos, 't');
      const [, valor = ''] = adentro.match(/<v(?: [^>]*)?>([\s\S]*?)<\/v>/) || [];
      const esTexto = tipo === 'str' || tipo === 'e' || valor === '';
      celdas[dato_(datos, 'r').replace(/\d/g, '')] =
        tipo === 's' ? textos[valor] : tipo === 'inlineStr' ? texto_(adentro) : esTexto ? letras_(valor) : Number(valor);
    }
    return celdas;
  });

  const buscar = (fila, titulo) => Object.keys(fila).find((letra) => clave_(fila[letra]) === clave_(titulo));
  const titulos = filas.findIndex((fila) => buscar(fila, 'Producto') && buscar(fila, 'Precio venta'));
  if (titulos === -1) throw new Error(`en la hoja ${HOJA_DE_LA_LISTA} no encuentro las columnas Producto y Precio venta.`);
  const [producto, venta] = ['Producto', 'Precio venta'].map((titulo) => buscar(filas[titulos], titulo));

  const precios = new Map();
  let conPrecio = 0;
  for (const fila of filas.slice(titulos + 1)) {
    const nombre = clave_(fila[producto] ?? '');
    if (!nombre) continue;
    const precio = typeof fila[venta] === 'number' && fila[venta] > 0 ? fila[venta] : null;
    if (precio !== null) conPrecio++;
    const anteriores = precios.get(nombre) ?? [];
    if (!anteriores.includes(precio)) precios.set(nombre, [...anteriores, precio]);
  }
  if (conPrecio === 0) {
    throw new Error(`la hoja ${HOJA_DE_LA_LISTA} no tiene ningún precio. Abrilo con Excel (no con Google), fijate que se arme la lista y guardalo.`);
  }
  return precios;
}

/** El valor de un dato de una etiqueta: de <sheet name="Lista"/>, name es Lista. */
function dato_(etiqueta, nombre) {
  const encontrado = String(etiqueta).match(new RegExp(`(?:^|\\s)${nombre}="([^"]*)"`));
  return encontrado ? letras_(encontrado[1]) : '';
}

/** El texto de una celda, que puede venir en varios pedazos si tiene partes con otro formato. */
function texto_(xml) {
  return letras_([...xml.matchAll(/<t(?: [^>]*)?>([\s\S]*?)<\/t>/g)].map(([, pedazo]) => pedazo).join(''));
}

/** En esos archivos, < > & y las comillas van escritos con un código. */
function letras_(texto) {
  const signos = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };
  return texto.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (todo, numero, hexa, nombre) =>
    nombre ? signos[nombre] ?? todo : String.fromCodePoint(numero ? Number(numero) : parseInt(hexa, 16)),
  );
}

/**
 * Para comparar dos textos sin que importen las tildes, las mayúsculas, los espacios ni los signos. Entre dos números, el
 * punto y la coma cuentan, y son lo mismo: "x 7,5 Kg." es igual a "X 7.5 KG" y distinto de "x 75 kg".
 */
function clave_(texto) {
  return String(texto)
    .normalize('NFD')
    .toLowerCase()
    .replace(/(\d)[.,](?=\d)/g, '$1_')
    .replace(/[^a-z0-9_]/g, '');
}

/** Si ya pasó una fecha escrita como 31/12/2026. Una que no se entiende cuenta como que no pasó. */
function termino_(fecha) {
  const [dia, mes, ano] = String(fecha).split('/').map(Number);
  return new Date(ano, mes - 1, dia + 1) <= new Date();
}

function fecha_(fecha) {
  return Utilities.formatDate(fecha, 'America/Argentina/Buenos_Aires', "d/M/yyyy 'a las' HH:mm");
}
