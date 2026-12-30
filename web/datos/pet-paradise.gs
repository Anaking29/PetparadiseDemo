/**
 * El programa del Google Sheets del local, donde está todo: la lista de precios, los productos de la página y los puntos.
 * Va adentro de esa planilla, en Extensiones → Apps Script. Hace cuatro cosas:
 * - Cuando pegan la lista de un proveedor en "marco para listas", arma "Lista ordenada" con los precios de venta.
 * - A los pocos minutos pasa esos precios a los productos de la página (la hoja Productos).
 * - En "Cargar puntos", suma los puntos de lo que pagó cada cliente y los anota en "Historial de puntos".
 * - Le contesta a la página lo que le pregunta: los productos, los datos del local, los banners y los puntos de un DNI.
 *
 * La planilla es privada, porque tiene los costos, las ganancias y los DNI. De ahí la página recibe solo lo que dice
 * PARA_LA_PAGINA y, de los puntos, los del DNI que consulta.
 *
 * Los pasos para instalarlo están en web/README.md, en "El Google Sheets del local".
 */

const MARCO = 'marco para listas';
const LISTA = 'Lista ordenada';
const PRODUCTOS = 'Productos';
const AVISOS = 'Avisos de la lista';
const PUNTOS = 'Cargar puntos';
const HISTORIAL = 'Historial de puntos';

/** Con qué se arma la lista: la hoja, desde qué renglón y cuántas columnas. Si cambia algo de ahí, se arma de nuevo. */
const ENTRADAS = [
  [MARCO, 2, 5],
  ['Ganancias', 5, 6],
  ['Reglas', 6, 11],
  ['Productos conocidos', 6, 8],
];

/** Lo único de cada hoja que sale de esta planilla. Lo que no está acá no lo ve nadie de afuera. */
const PARA_LA_PAGINA = {
  [PRODUCTOS]: [
    'Código', 'Nombre', 'Marca', 'Animal', 'Categoría', 'Peso (kg)', 'Precio', 'Precio promo', 'Promo desde', 'Promo hasta',
    'Stock', 'Foto', 'Descripción', 'Más vendido', 'Publicar',
  ],
  'Datos del local': ['Dato', 'Valor'],
  Banners: ['Título chico', 'Título', 'Texto', 'Botón', 'Enlace', 'Foto', 'Publicar'],
};

/** En "Cargar puntos" se escribe en el renglón 2. Desde el 4 hay un renglón por cliente: ahí también se puede cargar. */
const CARGA = 2;
const CLIENTES = 4;
/** Las columnas de esa hoja, contadas desde 0. */
const [DNI, PAGO, TIENE, GASTA, FECHA, AVISO] = [0, 1, 2, 3, 4, 5];
const AYUDA = '← Escribí el DNI y cuánto pagó, y apretá Enter. Si canjea un premio, poné los puntos que gasta.';
const DNI_MAL = 'Revisá el DNI: tiene 7 u 8 números.';
/** Una compra de más que esto, en pesos, seguro es un error. Por ejemplo, si escriben el DNI donde va cuánto pagó. */
const MAXIMO = 3000000;

/** Si un precio pasa a más del doble o a menos de la mitad, lo más probable es que la lista tenga un error. */
const SALTO = 2;
/** El precio más bajo que acepta la página (MIN_AMOUNT, en web/src/lib/planilla.ts). */
const MINIMO = 500;

// ---------------------------------------------------------------------------------------------- Cuándo hace cada cosa

/** Se ejecuta una sola vez, al instalarlo. Es lo que pide el permiso de Google. */
function preparar() {
  const planilla = SpreadsheetApp.getActiveSpreadsheet();
  // Con la configuración de Argentina, 53.300 son cincuenta y tres mil trescientos, y 5/1 es el 5 de enero.
  planilla.setSpreadsheetLocale('es_AR');
  planilla.setSpreadsheetTimeZone('America/Argentina/Buenos_Aires');
  PropertiesService.getScriptProperties().setProperty('planilla', planilla.getId());
  // Lista ordenada se arma sola: si alguien escribe ahí, Google le avisa antes.
  const lista = hoja_(LISTA);
  if (lista.getProtections(SpreadsheetApp.ProtectionType.SHEET).length === 0) lista.protect().setWarningOnly(true);
  prepararPuntos_();
  for (const reloj of ScriptApp.getProjectTriggers()) ScriptApp.deleteTrigger(reloj);
  ScriptApp.newTrigger('revisar').timeBased().everyMinutes(5).create();
  console.log(pasarALaPagina_());
  console.log(estado_());
}

/** El menú que aparece arriba al abrir la planilla. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Pet Paradise')
    .addItem('Pasar los precios a la página ahora', 'pasarAhora')
    .addItem('Ordenar la lista de nuevo', 'ordenarAhora')
    .addToUi();
}

/** Google la llama sola cada vez que alguien escribe o pega algo en la planilla. */
function onEdit(e) {
  const nombre = e.range.getSheet().getName();
  if (nombre === PUNTOS) avisando_(PUNTOS, () => cargarPuntos_(e.range));
  if (ENTRADAS.some(([entrada]) => entrada === nombre)) ordenarAhora();
}

/** Arma "Lista ordenada" y muestra un cartel con el resultado. */
function ordenarAhora() {
  const pedido = Date.now();
  avisando_(LISTA, () =>
    deAUno_(() => {
      // Si mientras esperaba el turno alguien la armó, ya tiene este cambio.
      const datos = PropertiesService.getDocumentProperties();
      if (Number(datos.getProperty('ordenada')) > pedido) return '';
      const empieza = Date.now();
      const resumen = ordenar_(entradas_());
      datos.setProperty('ordenada', String(empieza));
      return resumen;
    }),
  );
}

function pasarAhora() {
  avisando_('Precios de la página', () => pasarALaPagina_());
}

/**
 * Google la llama sola cada 5 minutos. Los precios pasan a la página cuando la lista quedó igual que la vez anterior:
 * mientras la están pegando, los nombres y los costos pueden no coincidir.
 */
function revisar() {
  try {
    cargarPuntos_();
  } catch (error) {
    console.error(error.message); // Un problema en los puntos no frena los precios.
  }
  const datos = PropertiesService.getDocumentProperties();
  const entradas = entradas_();
  const huella = huella_(entradas);
  if (huella === datos.getProperty('pasada')) return;
  if (huella === datos.getProperty('vista')) return pasarALaPagina_();
  datos.setProperty('vista', huella);
  // También se arma acá, por si el cambio no avisó (por ejemplo, si trajeron la hoja con Archivo → Importar).
  deAUno_(() => ordenar_(entradas));
}

/** Que dos personas a la vez, o el menú y el reloj, no escriban en la misma hoja al mismo tiempo. */
function deAUno_(hacer, turno = LockService.getDocumentLock()) {
  turno.waitLock(20000);
  try {
    const resultado = hacer();
    SpreadsheetApp.flush(); // Que quede escrito antes de darle el turno al que sigue.
    return resultado;
  } finally {
    turno.releaseLock();
  }
}

/** Muestra abajo a la derecha lo que devuelve, o el problema que hubo. */
function avisando_(titulo, hacer) {
  let texto;
  try {
    texto = hacer();
  } catch (error) {
    texto = error.message;
  }
  if (texto) SpreadsheetApp.getActiveSpreadsheet().toast(texto, titulo, 15);
}

// ------------------------------------------------------------------------------------------------- La lista de precios

/** Los renglones de las hojas con las que se arma la lista. */
function entradas_() {
  return ENTRADAS.map(([nombre, desde, columnas]) => {
    const hoja = hoja_(nombre);
    const cantidad = hoja.getLastRow() - desde + 1;
    return cantidad < 1 ? [] : hoja.getRange(desde, 1, cantidad, columnas).getValues();
  });
}

/** Un código corto que cambia si cambia cualquier dato de la lista. */
function huella_(entradas) {
  const { computeDigest, base64Encode, DigestAlgorithm, Charset } = Utilities;
  return base64Encode(computeDigest(DigestAlgorithm.MD5, JSON.stringify(entradas), Charset.UTF_8));
}

/** Escribe "Lista ordenada", del renglón 5 para abajo. Devuelve un resumen. */
function ordenar_(entradas) {
  const filas = armarLista_(...entradas);
  const hoja = hoja_(LISTA);
  const faltan = filas.length + 4 - hoja.getMaxRows();
  if (faltan > 0) hoja.insertRowsAfter(hoja.getMaxRows(), faltan);
  const sobran = hoja.getLastRow() - 4 - filas.length;
  if (filas.length > 0) hoja.getRange(5, 1, filas.length, filas[0].length).setValues(filas);
  if (sobran > 0) hoja.getRange(5 + filas.length, 1, sobran, 12).clearContent();

  const con = (texto) => filas.filter(([, , , , , , , , , , nota]) => nota.includes(texto)).length;
  const resumen =
    filas.length === 0
      ? `Pegá una lista en la hoja ${MARCO}.`
      : `${filas.length} productos  |  ${con('Revisar')} para revisar  |  ${con('Repetido')} repetidos con otro precio  |  ` +
        `${con('En falta')} en falta`;
  hoja.getRange(2, 1).setValue(resumen);
  return resumen;
}

/**
 * Las cuentas de la lista: qué marca, animal y tamaño tiene cada producto, y a cuánto se vende. Son las mismas que hacía
 * el Excel "Lista de precios automatica". Recibe los renglones de cada hoja, sin los títulos, y devuelve los de
 * "Lista ordenada", ya ordenados.
 */
function armarLista_(marco, ganancias, reglas, conocidos) {
  const [[, gananciaGeneral, gananciaKiloGeneral], [, redondeo]] = ganancias;
  const marcas = new Map();
  for (const fila of ganancias.slice(4)) guardar_(marcas, minusculas_(fila[0]), fila);
  const porNombre = new Map();
  for (const fila of conocidos) guardar_(porNombre, mayusculas_(fila[0]), fila);
  const [reglasMarca, reglasAnimal, reglasTamano] = [0, 3, 6].map((columna) =>
    reglas.filter((fila) => fila[columna] !== '').map((fila) => {
      const palabra = String(fila[columna]);
      return { buscar: ` ${palabra.toUpperCase()}${palabra.length <= 4 ? ' ' : ''}`, es: fila[columna + 1] };
    }),
  );
  const orden = (columna) => new Map(reglas.map((fila, i) => [minusculas_(fila[columna]), i]).filter(([nombre]) => nombre));
  const [ordenAnimal, ordenTamano] = [orden(9), orden(10)];
  const redondear = (precio) => Math.round(Number((precio / redondeo).toPrecision(15))) * redondeo;

  const vistos = new Set();
  const veces = new Map();
  const productos = [];
  let marcaDeArriba = '';
  for (const [celda, celdaCosto, , , celdaMarca] of marco) {
    const nombre = typeof celda === 'string' ? espacios_(celda.replace(/[\u00a0\n]/g, ' ')) : '';
    const marcaEscrita = espacios_(String(celdaMarca));
    marcaDeArriba = marcaEscrita || (nombre ? marcaDeArriba : '');
    if (!nombre) continue;
    const costo = costo_(celdaCosto);
    if (costo === '' && !/falta/i.test(celdaCosto)) continue;
    const clave = mayusculas_(nombre);
    // El mismo producto con el mismo costo va una sola vez.
    const repetido = `${clave}|${costo === '' ? '' : Number(costo.toPrecision(15))}`;
    if (vistos.has(repetido)) continue;
    vistos.add(repetido);
    veces.set(clave, (veces.get(clave) || 0) + 1);

    const conocido = porNombre.get(clave);
    const palabras = ` ${espacios_(clave.replace(/[./\-(),+;:]/g, ' '))} `;
    const cumplen = (lista) => lista.filter(({ buscar }) => palabras.includes(buscar)).map(({ es }) => es);

    const marca = marcaEscrita || (conocido ? conocido[2] : cumplen(reglasMarca)[0] || marcaDeArriba) || 'Revisar marca';
    const deLaMarca = marcas.get(minusculas_(marca));
    const animal = (conocido && conocido[3]) || animal_(clave, marca, deLaMarca, cumplen(reglasAnimal), cumplen(reglasTamano));
    const tamano = (conocido && conocido[4]) || tamano_(animal, cumplen(reglasTamano));
    const kilosDelNombre = kilos_(clave);
    let kilos = '';
    if (conocido) kilos = conocido[5] > 0 ? conocido[5] : '';
    else if (kilosDelNombre >= 7 && kilosDelNombre <= 50 && !clave.includes(' UNI')) kilos = kilosDelNombre;

    // La ganancia propia del producto; si no tiene, la de su marca; si no, la general.
    const ganancia = primera_(conocido && conocido[6], deLaMarca && deLaMarca[1], gananciaGeneral);
    const gananciaKilo = kilos === '' ? '' : primera_(conocido && conocido[7], deLaMarca ? deLaMarca[2] : gananciaKiloGeneral);
    const venta = costo === '' ? '' : redondear(costo * (1 + ganancia));
    const ventaKilo = costo === '' || gananciaKilo === '' ? '' : redondear((costo / kilos) * (1 + gananciaKilo));

    const color = deLaMarca && deLaMarca[5] > 0 ? deLaMarca[5] : ((marca.length * 7 + marca.charCodeAt(0)) % 12) + 1;
    const grupo = marca === 'Revisar marca' ? 2 : /sin marca/i.test(marca) ? 1 : 0;
    productos.push({
      clave,
      lugar: [
        grupo, minusculas_(marca), ordenAnimal.get(minusculas_(animal)) ?? 99, ordenTamano.get(minusculas_(tamano)) ?? 99,
        clave.slice(0, 25), kilosDelNombre, clave,
      ],
      fila: [marca, animal, tamano, (conocido && conocido[1]) || nombre, costo, venta, kilos, ventaKilo, ganancia, gananciaKilo, '', color],
    });
  }

  for (const { clave, fila } of productos) {
    const [marca, animal, , , costo, venta] = fila;
    fila[10] = [
      costo === '' && 'En falta',
      marca === 'Revisar marca' && 'Revisar marca',
      animal === 'Revisar' && 'Revisar animal',
      venta !== '' && venta <= costo && 'Se vende sin ganancia',
      veces.get(clave) > 1 && 'Repetido con otro precio',
    ].filter(Boolean).join('. ');
  }
  return productos.sort((a, b) => comparar_(a.lugar, b.lugar)).map(({ fila }) => fila);
}

function animal_(clave, marca, deLaMarca, animales, tamanos) {
  const otro = animales.find((animal) => animal !== 'Gato' && animal !== 'Perro');
  if (otro) return otro;
  const [gato, perro] = ['Gato', 'Perro'].map((animal) => animales.includes(animal));
  if (gato && perro) return clave.includes('PERRO') ? 'Perro y Gato' : 'Gato';
  if (gato) return 'Gato';
  if (perro) return 'Perro';
  if (deLaMarca && deLaMarca[3]) return deLaMarca[3];
  // Si habla de razas chicas o grandes, es de perro.
  return tamanos.length > 0 && !/sin marca/i.test(marca) ? 'Perro' : 'Revisar';
}

function tamano_(animal, tamanos) {
  if (animal === 'Revisar') return 'Revisar';
  if (animal !== 'Perro' && animal !== 'Perro y Gato') return 'No aplica';
  if (tamanos.includes('Mediana') && tamanos.includes('Grande')) return 'Mediana y Grande';
  return tamanos[0] || 'Todos los tamaños';
}

/** El costo como número. Si está escrito como texto, entiende "$ 53.300", "53.300,50" y "53300.50". '' si no hay. */
function costo_(celda) {
  if (typeof celda === 'number') return celda > 0 ? celda : '';
  if (typeof celda !== 'string') return '';
  const texto = celda.replace(/[$\s\u00a0]/g, '');
  const [punto, coma] = [texto.indexOf('.'), texto.indexOf(',')];
  const puntoDecimal = coma === -1 ? /^[^.]*\.(?!\d{3}$)[^.]*$/.test(texto) : punto > coma;
  const costo = puntoDecimal ? numero_(texto, '.', ',') : numero_(texto, ',', '.');
  return costo > 0 ? costo : '';
}

/** Los kilos que dice el nombre: 7.5 en "CACHORRO X 7,5 KG". 0 si no dice. */
function kilos_(clave) {
  const texto = clave.replace(/X/g, ' ').replace(/,/g, '.').replace(/ *\+ ?/g, '+');
  let hasta = texto.indexOf('KG');
  if (hasta === -1 && texto.endsWith('K')) hasta = texto.length - 1;
  if (hasta < 1) return 0;
  const [cantidad] = espacios_(texto.slice(0, hasta)).split(' ').pop().split('+');
  return numero_(cantidad, '.', ',');
}

/** Un número escrito con esos signos para los decimales y los miles. 0 si no es un número. */
function numero_(texto, decimal, miles) {
  const [enteros, decimales = '', ...otros] = texto.split(decimal);
  const numero = `${enteros.split(miles).join('')}.${decimales}`;
  return otros.length === 0 && /^(\d+\.\d*|\.\d+)$/.test(numero) ? Number(numero) : 0;
}

/** Sin espacios de más. */
function espacios_(texto) {
  return texto.replace(/ +/g, ' ').replace(/^ | $/g, '');
}

/** El nombre en mayúsculas y sin tildes, para reconocerlo aunque lo escriban distinto. */
function mayusculas_(texto) {
  const letras = String(texto).normalize('NFC').toUpperCase().normalize('NFD').replace(/[\u0300\u0301\u0303\u0308]/g, '');
  return espacios_(letras.normalize('NFC').replace(/[~*?\s\u00a0]/g, ' '));
}

function minusculas_(texto) {
  return String(texto).toLowerCase();
}

/** Lo guarda si no está: vale el de más arriba. */
function guardar_(mapa, clave, valor) {
  if (clave && !mapa.has(clave)) mapa.set(clave, valor);
}

/** El primero que es un número. '' si no hay ninguno. */
function primera_(...valores) {
  return valores.find((valor) => typeof valor === 'number') ?? '';
}

function comparar_(a, b) {
  for (let i = 0; i < a.length; i++) {
    const orden = typeof a[i] === 'number' ? a[i] - b[i] : a[i].localeCompare(b[i], 'es');
    if (orden !== 0) return orden;
  }
  return 0;
}

// ------------------------------------------------------------------------------------------- Los precios de la página

/** Pasa los precios de la lista a la hoja Productos y completa los avisos. Devuelve un resumen. */
function pasarALaPagina_() {
  return deAUno_(() => {
    const entradas = entradas_();
    ordenar_(entradas);
    const filas = armarLista_(...entradas);
    const guardar = () => PropertiesService.getDocumentProperties().setProperty('pasada', huella_(entradas));

    if (!filas.some(([, , , , , venta]) => venta !== '')) {
      const problema = `La hoja ${LISTA} no tiene ningún precio. En la página siguen los de antes.`;
      anotar_([problema, '', ''], []);
      guardar();
      return problema;
    }
    // Para cada producto, sus precios distintos. Casi siempre es uno solo; null si está en falta.
    const precios = new Map();
    for (const [, , , producto, , venta] of filas) {
      const anteriores = precios.get(clave_(producto)) || [];
      const precio = venta === '' ? null : venta;
      if (!anteriores.includes(precio)) precios.set(clave_(producto), [...anteriores, precio]);
    }

    const { siguen, cambiados, avisos } = pasarPrecios_(hoja_(PRODUCTOS), precios);
    const cambios = cambiados === 1 ? 'cambió 1 precio' : `cambiaron ${cambiados} precios`;
    anotar_(
      [
        `Última vez que se pasaron los precios a la página: ${fecha_(new Date())}. En la lista había ${filas.length} productos.`,
        `${siguen} productos de la página siguen la lista. Esa vez ${cambios}.`,
        avisos.length === 0 ? 'No hay avisos.' : `Avisos: ${avisos.length}.`,
      ],
      avisos,
    );
    guardar();
    const hay = avisos.length === 1 ? 'Hay 1 aviso' : `Hay ${avisos.length} avisos`;
    return `Listo: ${cambios}. ${avisos.length === 0 ? 'No hay avisos.' : `${hay} en la hoja ${AVISOS}.`}`;
  });
}

/** Cambia la columna Precio de los productos que tienen completo "Nombre en la lista". */
function pasarPrecios_(hoja, precios) {
  const [titulos, ...filas] = hoja.getDataRange().getValues();
  const claves = titulos.map(clave_);
  const columna = (titulo) => {
    const numero = claves.indexOf(clave_(titulo));
    if (numero === -1) throw new Error(`A la hoja ${PRODUCTOS} le falta la columna ${titulo}.`);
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
    if (opciones.length === 0) return avisar('En la lista está en falta, sin precio. Sigue el que tenía.');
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

/** Completa la hoja de avisos: tres renglones arriba y, desde el 7, un producto por renglón. */
function anotar_(renglones, avisos) {
  const hoja = hoja_(AVISOS);
  hoja.getRange(2, 1, 3, 1).setValues(renglones.map((texto) => [texto]));
  const usados = hoja.getLastRow() - 6;
  if (usados > 0) hoja.getRange(7, 1, usados, 6).clearContent();
  if (avisos.length > 0) hoja.getRange(7, 1, avisos.length, 6).setValues(avisos);
}

// ------------------------------------------------------------------------------------------------ Los puntos por DNI

/**
 * Suma los puntos de lo que pagaron, descuenta los que gastan y borra esos dos números, así queda listo para el que sigue.
 * Mira los renglones que tocaron. Si no le dicen cuáles, todos, por si Google no avisó de alguno.
 */
function cargarPuntos_(tocado) {
  const hoja = hoja_(PUNTOS);
  const arriba = hoja.getRange(CARGA, 1, 1, 6);
  // Se mira antes de esperar el turno, por si mientras tanto ya escriben el DNI del que sigue.
  const [escrito] = arriba.getValues();
  const cargar = () => {
    if (hoja.getLastRow() === hoja.getMaxRows()) hoja.insertRowsAfter(hoja.getMaxRows(), 500);
    // Con uno vacío de más, para un cliente nuevo.
    const filas = hoja.getRange(1, 1, Math.max(CLIENTES, hoja.getLastRow() + 1), 6).getValues();
    const antes = filas.map((fila) => [...fila]);
    const carga = filas[CARGA - 1];
    const clientes = filas.slice(CLIENTES - 1);
    const falta = (fila) => fila[PAGO] !== '' || fila[GASTA] !== '';
    const [desde, hasta] = tocado ? [tocado.getRow(), tocado.getLastRow()] : [1, filas.length];
    const tocadas = filas.slice(desde - 1, hasta).filter((fila) => fila === carga || clientes.includes(fila));
    if (!tocado && !tocadas.some(falta)) return '';

    const historial = hoja_(HISTORIAL);
    const valor = valorDeHoy_();
    const anotaciones = [];
    const resultados = [];
    for (const fila of tocadas) {
      const esElMismo = tocado && fila === carga && escrito[PAGO] === fila[PAGO] && escrito[GASTA] === fila[GASTA];
      const dni = dni_(esElMismo ? escrito[DNI] : fila[DNI]);
      // Escrito con puntos o espacios, puede quedar como texto. Las fórmulas lo buscan como número.
      if (dni_(fila[DNI])) fila[DNI] = Number(dni_(fila[DNI]));
      if (falta(fila)) {
        const { aviso, anotacion } = cargarUno_(fila, dni, clientes, valor);
        if (anotacion) anotaciones.push(anotacion);
        // Si salió bien, el aviso queda arriba. En la lista ya se ven los puntos.
        fila[AVISO] = anotacion && fila !== carga ? '' : aviso;
        resultados.push(aviso);
      } else if (fila[DNI] !== '' && !dni) {
        fila[AVISO] = DNI_MAL;
      } else if (fila !== carga) {
        fila[AVISO] = '';
      } else if (!dni || !String(fila[AVISO]).startsWith(`Listo: ${miles_(dni)} `)) {
        fila[AVISO] = AYUDA; // Si es el que se acaba de cargar, sigue diciendo cuántos puntos sumó.
      }
    }

    // Escribe solo lo que cambió, para no pisar lo que estén escribiendo en otra celda.
    filas.forEach((fila, i) =>
      fila.forEach((dato, j) => {
        if (dato !== antes[i][j]) hoja.getRange(i + 1, j + 1).setValue(dato);
      }),
    );
    for (const anotacion of anotaciones) historial.appendRow(anotacion);
    if (tocadas.includes(carga)) {
      ponerFormulas_(arriba);
      // Vuelve al DNI, para cargar al que sigue sin usar el mouse.
      if (tocado && anotaciones.length > 0) hoja.getRange(CARGA, DNI + 1).activate();
    }
    return resultados.length > 1 ? `${resultados.length} cargas. La última: ${resultados.pop()}` : resultados[0] || '';
  };
  // Tiene su propio turno: no espera a que se ordene la lista de precios.
  return deAUno_(cargar, LockService.getScriptLock());
}

/**
 * Carga lo que dice un renglón en el cliente que corresponde, o en uno nuevo. Devuelve qué pasó y, si salió bien, lo que se
 * anota en el historial. Con un menos adelante es al revés: sirve para corregir una carga o si devuelven la compra.
 */
function cargarUno_(fila, dni, clientes, valor) {
  if (!dni) return { aviso: fila[DNI] === '' ? 'Falta el DNI.' : DNI_MAL };
  const monto = typeof fila[PAGO] === 'number' ? fila[PAGO] : costo_(fila[PAGO]) || 0;
  if (fila[PAGO] !== '' && (Math.abs(monto) < MINIMO || Math.abs(monto) > MAXIMO)) {
    return { aviso: 'Revisá cuánto pagó: va el monto completo, solo con números. Por ejemplo, 38900.' };
  }
  const gasto = fila[GASTA] === '' ? 0 : fila[GASTA];
  if (!Number.isInteger(gasto)) return { aviso: 'Revisá los puntos que gasta: va solo el número. Por ejemplo, 500.' };

  const suyos = clientes.filter((cliente) => dni_(cliente[DNI]) === dni);
  const tenia = suyos.reduce((total, cliente) => total + (Number(cliente[TIENE]) || 0), 0);
  const suma = Math.trunc(monto / valor);
  const tiene = tenia + suma - gasto;
  if (tiene < 0) {
    // Se borran, para que no se le descuenten al que sigue.
    fila[GASTA] = '';
    if (monto < 0) fila[PAGO] = '';
    return { aviso: `No le alcanzan los puntos: ${miles_(dni)} tiene ${miles_(tenia)}. No se descontó nada.` };
  }

  // Los puntos de cada uno están en un solo renglón, aunque hayan escrito el DNI en otro.
  const vacio = (cliente) => cliente.every((dato) => dato === '');
  const cliente = suyos.find((uno) => uno[TIENE] !== '') || suyos[0] || clientes.find(vacio);
  for (const otro of suyos) if (otro !== cliente) otro.fill('');
  fila[PAGO] = fila[GASTA] = '';
  const ahora = new Date();
  [cliente[DNI], cliente[TIENE], cliente[FECHA]] = [Number(dni), tiene, ahora];
  return {
    aviso: `Listo: ${miles_(dni)} ${contar_(suma, gasto)}. Ahora tiene ${miles_(tiene)}.`,
    anotacion: [ahora, Number(dni), monto || '', suma || '', gasto || '', tiene],
  };
}

/** "sumó 1.000 puntos y gastó 500 puntos" */
function contar_(suma, gasto) {
  const cuantos = (numero) => (Math.abs(numero) === 1 ? '1 punto' : `${miles_(Math.abs(numero))} puntos`);
  const partes = [];
  if (suma !== 0 || gasto === 0) partes.push(`${suma < 0 ? 'perdió' : 'sumó'} ${cuantos(suma)}`);
  if (gasto !== 0) partes.push(`${gasto < 0 ? 'recuperó' : 'gastó'} ${cuantos(gasto)}`);
  return partes.join(' y ');
}

/** Los puntos de un DNI, como los ve en la página. */
function puntosDe_(dni) {
  let total = 0;
  for (const [numero, , puntos] of leer_(PUNTOS, 3, CLIENTES)) {
    if (dni_(numero) === dni && typeof puntos === 'number') total += puntos;
  }
  return Math.max(0, total);
}

/** Los números de un DNI, escrito con puntos o sin ellos. '' si no son 7 u 8. */
function dni_(dato) {
  const digitos = typeof dato === 'number' ? String(dato) : String(dato).replace(/[\s.-]/g, '');
  return /^[1-9]\d{6,7}$/.test(digitos) ? digitos : '';
}

/** 1650 → "1.650" */
function miles_(numero) {
  return String(numero).replace(/\B(?=(\d{3})+$)/g, '.');
}

/** Lo que hace falta una sola vez en las hojas de los puntos. */
function prepararPuntos_() {
  const hoja = hoja_(PUNTOS);
  ponerFormulas_(hoja.getRange(CARGA, 1, 1, 6));
  hoja.getRange(CARGA, AVISO + 1).setValue(AYUDA);
  // Si alguien escribe por error donde se completa solo, Google le avisa antes.
  const { SHEET } = SpreadsheetApp.ProtectionType;
  if (hoja.getProtections(SHEET).length === 0) {
    const seEscribe = ['A2:B2', 'D2', 'B4:B', 'D4:D'].map((celdas) => hoja.getRange(celdas));
    hoja.protect().setWarningOnly(true).setUnprotectedRanges(seEscribe);
  }
  const historial = hoja_(HISTORIAL);
  if (historial.getProtections(SHEET).length === 0) historial.protect().setWarningOnly(true);
}

/** En el renglón de arriba, los puntos que tiene ese DNI y cuándo vino. Las pone de nuevo si alguien las borró. */
function ponerFormulas_(arriba) {
  const [puestas] = arriba.getFormulas();
  const formulas = [
    [TIENE, '=IF(A2="";"";SUMIF(A4:A;A2;C4:C))'],
    [FECHA, '=IF(A2="";"";IFERROR(VLOOKUP(A2;A4:E;5;0);"Cliente nuevo"))'],
  ];
  for (const [columna, formula] of formulas) {
    if (!puestas[columna]) arriba.getCell(1, columna + 1).setFormula(formula);
  }
}

/** Cada cuántos pesos se suma 1 punto hoy: el último renglón cuya fecha ya llegó. */
function valorDeHoy_() {
  const ahora = new Date();
  let valor = 0;
  for (const [desde, pesos] of leer_('Valor del punto', 2)) {
    if (typeof pesos !== 'number' || pesos <= 0) continue;
    if (!valor || new Date(desde) <= ahora) valor = pesos;
  }
  if (!valor) throw new Error('la hoja Valor del punto está vacía.');
  return valor;
}

// ------------------------------------------------------------------------------------- Lo que le contesta a la página

/** Los productos, los datos del local y los banners. Si alguien abre la dirección en el navegador, dice si anda bien. */
function doGet(e) {
  if (e && e.parameter && e.parameter.datos === 'pagina') {
    return contestar_(() => ({
      hojas: Object.entries(PARA_LA_PAGINA).map(([sheet, columnas]) => ({ sheet, data: publico_(sheet, columnas) })),
    }));
  }
  let texto;
  try {
    buscarla_();
    texto = estado_();
  } catch (error) {
    texto = 'Todavía falta algo: ' + error.message;
  }
  return ContentService.createTextOutput(texto);
}

/** Los puntos de un DNI. Sin DNI, solo lo que es igual para todos: cuánto vale el punto y los premios. */
function doPost(e) {
  return contestar_(() => {
    const { dni } = JSON.parse(e.postData.contents);
    const respuesta = { valor: valorDeHoy_(), premios: leer_('Premios', 5) };
    if (dni) respuesta.puntos = puntosDe_(String(dni));
    return respuesta;
  });
}

function contestar_(armar) {
  let respuesta;
  try {
    buscarla_();
    respuesta = armar();
  } catch (error) {
    respuesta = { error: error.message };
  }
  return ContentService.createTextOutput(JSON.stringify(respuesta)).setMimeType(ContentService.MimeType.JSON);
}

/** De una hoja, solo esas columnas. Las fechas van como se escriben acá: 31/12/2026. */
function publico_(nombre, columnas) {
  const filas = hoja_(nombre).getDataRange().getValues();
  const permitidas = columnas.map(clave_);
  const lugares = filas[0].flatMap((titulo, lugar) => (permitidas.includes(clave_(titulo)) ? [lugar] : []));
  const zona = planilla_().getSpreadsheetTimeZone();
  const dato = (valor) => (valor instanceof Date ? Utilities.formatDate(valor, zona, 'dd/MM/yyyy') : valor);
  return filas.map((fila) => lugares.map((lugar) => dato(fila[lugar])));
}

function estado_() {
  const premios = leer_('Premios', 5).slice(1).filter((fila) => fila[4] !== 'No').length;
  const [titulos, ...productos] = publico_(PRODUCTOS, ['Nombre', 'Publicar']);
  const publicados = productos.filter(([nombre, publicar]) => nombre !== '' && clave_(publicar) !== 'no').length;
  return `Todo anda bien: ${publicados} productos en la página, 1 punto cada $${valorDeHoy_()} y ${premios} premios para canjear.`;
}

// ---------------------------------------------------------------------------------------------------------- Lo demás

/** Solo cuando le contesta a la página: ahí Google no da ninguna planilla por abierta, y hay que buscarla. */
let encontrada = null;

function buscarla_() {
  const codigo = PropertiesService.getScriptProperties().getProperty('planilla');
  if (!codigo) throw new Error('en Apps Script, elegí la función preparar y tocá Ejecutar.');
  encontrada = SpreadsheetApp.openById(codigo);
}

function planilla_() {
  return encontrada || SpreadsheetApp.getActiveSpreadsheet();
}

function hoja_(nombre) {
  const hoja = planilla_().getSheetByName(nombre);
  if (!hoja) throw new Error(`No encuentro la hoja ${nombre}. Si le cambiaron el nombre, hay que ponerle el de antes.`);
  return hoja;
}

/** Las primeras columnas de una hoja, sin los renglones vacíos. Si no le dicen desde cuál, el primero son los títulos. */
function leer_(nombre, columnas, desde = 1) {
  const hoja = hoja_(nombre);
  return hoja
    .getRange(desde, 1, Math.max(1, hoja.getLastRow() - desde + 1), columnas)
    .getValues()
    .filter((fila) => fila[0] !== '');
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
  const dia = fecha instanceof Date ? fecha : new Date(...String(fecha).split('/').reverse().map((n, i) => Number(n) - (i === 1 ? 1 : 0)));
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() + 1) <= new Date();
}

function fecha_(fecha) {
  return Utilities.formatDate(fecha, 'America/Argentina/Buenos_Aires', "d/M/yyyy 'a las' HH:mm");
}
