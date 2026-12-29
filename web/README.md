# Pet Paradise · tienda online (prototipo)

Prototipo de la tienda, con los productos del local (pasados de su Excel el 10/12/2026, con los precios de venta del 17/12/2026). Por ahora funciona como **catálogo**: muestra los productos y los precios, y las consultas van por WhatsApp. El carrito está hecho como demo y se prende desde la planilla (ver [Compras en la página](#compras-en-la-página)). Los puntos se prenden al conectar su propia planilla (ver [Puntos por DNI](#puntos-por-dni)).

## Cómo verla en tu compu

1. Instalá [Node.js](https://nodejs.org) (la versión LTS).
2. Abrí una terminal en esta carpeta (`web`) y corré, solo la primera vez:

   ```
   npm install
   ```

3. Para prender la tienda:

   ```
   npm run dev
   ```

4. Entrá a http://localhost:3000 en el navegador.

## Qué tiene

- **Catálogo** (como está ahora): sin carrito. Cada producto tiene un botón **Consultar** que abre WhatsApp con el nombre y el código del producto.
- **Inicio**: carrusel de destacados, las promos (en un recuadro de color, apenas abajo, mientras haya alguna), accesos a Perros, Gatos y Otras mascotas, categorías, más vendidos (si los hay), marcas y datos del local (y los puntos, cuando estén conectados).
- **Perros**, **Gatos** y **Otras mascotas** (aves, conejos y roedores, animales de granja): categorías (alimento seco y húmedo, snacks, juguetes, accesorios, piedras sanitarias, antiparasitarios), filtros y orden por precio. Las categorías sin productos no aparecen, y las listas largas se ven de a 24 productos, con un botón **Ver más productos**.
- **Marcas**, **Promociones** y ficha de cada producto, con precio por kilo y cuotas.
- **Buscador**: entiende plurales, errores de tipeo ("wiskas"), otras formas de decir lo mismo ("comida para gatitos", "piedritas"), pesos ("15kg") y códigos ("PER-0097"). Si algo no está, lo dice, muestra lo más parecido y ofrece preguntar por WhatsApp.
- **Promos**: cada una tiene en la planilla su precio y sus fechas, y empieza y termina sola. Mientras hay alguna, aparecen en el inicio, en la barra de arriba, en el menú y en Promociones. Cada producto muestra el precio de siempre tachado, el descuento y hasta cuándo vale, y el mensaje de WhatsApp dice el precio de la promo.
- **Carrito** (con las compras prendidas): pide nombre, celular y dirección de entrega (la dirección, solo si es envío) y manda el pedido por WhatsApp con todos esos datos. El pago con Mercado Pago figura como "Próximamente".
- **Puntos** (cuando esté conectada su planilla): el cliente pone el DNI, sin contraseña, y ve cuántos puntos tiene y qué puede canjear. El canje es en el local.
- **Contacto**: formulario que arma el mensaje de WhatsApp, datos del local, envíos y retiro.
- **Enlaces con foto**: al compartir la página por WhatsApp, Instagram o Facebook, aparece una imagen con el logo del local y, si es un producto, su foto.
- **Botón flotante de WhatsApp** en todas las páginas. En un producto, el mensaje ya lo nombra.
- **Botón de arrepentimiento** (Ley 24.240), página 404 y un aviso con el botón de WhatsApp por si algo falla.
- Se adapta al celular.
- Los productos, marcas, fotos, precios, stock, promos, banners y datos del local (WhatsApp, dirección, horarios, envíos y cuotas) salen de una planilla: se cambian sin tocar código. Los precios llegan solos a esa planilla desde la lista de precios del local, que es un Excel. Los puntos y los premios salen de otra, que es privada.

## El Google Sheets del local

Es una sola planilla, **privada**, con todo: la lista de precios, los productos de la página y los puntos. Reemplaza a las tres de más abajo ([la planilla](#la-planilla), el Excel de la [lista de precios](#lista-de-precios) y la [planilla de puntos](#puntos-por-dni)), que siguen valiendo mientras no esté instalada.

| Hoja | Para qué |
| --- | --- |
| **Inicio** | El índice, con el enlace a cada hoja. |
| **marco para listas** | Donde se pega la lista del proveedor: el producto en la columna A y el costo en la B. |
| **Lista ordenada** | Los precios de venta, por marca y animal. Se arma sola: ahí no se escribe. |
| **Ganancias**, **Productos conocidos** y **Reglas** | Con qué se arma la lista. |
| **Productos**, **Banners** y **Datos del local** | Lo que muestra la página, igual que en [la planilla](#la-planilla). |
| **Avisos de la lista** | Qué precios no pasaron a la página, y por qué. |
| **Cargar puntos**, **Premios**, **Valor del punto** y **Cartel** | Los [puntos por DNI](#puntos-por-dni). |
| **Cómo usar** | Qué va en cada columna. |

Al pegar una lista, **Lista ordenada** se arma en unos segundos. A los 5 o 10 minutos, cuando ya nadie la está tocando, los precios pasan a **Productos**, y en uno o dos minutos más los muestra la página. Para no esperar, tocá **Pet Paradise → Pasar los precios a la página ahora**. Qué productos siguen la lista y qué queda en los avisos es igual que en [Lista de precios](#lista-de-precios).

La página no puede abrir esta planilla. Le pregunta a un programa que tiene adentro (`datos/pet-paradise.gs`), que contesta solo las columnas anotadas en `PARA_LA_PAGINA` y, de los puntos, los del DNI consultado. En cambio, quien puede abrir la planilla ve todo, también los costos: se comparte solo con gente de confianza, cuenta por cuenta, y nunca con **Cualquier persona con el enlace**.

### Instalar el Google Sheets del local

Se hace una sola vez, con la cuenta de Google del local. Según el idioma de la cuenta, algún botón puede tener otro nombre.

1. Subí a Google Drive el Excel con todas las hojas (no está en esta carpeta, porque tiene los costos), abrilo y tocá **Archivo → Guardar como Hojas de cálculo de Google**. Se abre una copia: es la que se usa. Borrá el `.xlsx` de Drive para no confundirlas.
2. En la copia, tocá **Extensiones → Apps Script**. Si dice **No se puede abrir el archivo**, es porque en ese navegador hay más de una cuenta de Google abierta: hacelo en una ventana de incógnito, solo con la del local. Borrá lo que aparece, pegá todo el contenido de `datos/pet-paradise.gs` y guardalo con Ctrl + S. En **Configuración del proyecto**, la zona horaria tiene que ser la de Buenos Aires.
3. Arriba, elegí la función **preparar** y tocá **Ejecutar**. Google pide permiso para usar las hojas de cálculo de esa cuenta y para correr solo: se acepta como en el paso 3 de la [planilla de puntos](#conectar-la-planilla-de-puntos), y antes de **Continuar** hay que marcar **Seleccionar todos**. Abajo tiene que decir "Todo anda bien"; si no aparece, tocá **Ejecutar** de nuevo.
4. Publicalo como **App web**, igual que en el paso 4 de la [planilla de puntos](#conectar-la-planilla-de-puntos), y copiá la dirección que termina en `/exec`. Al abrirla en el navegador tiene que decir "Todo anda bien" y cuántos productos hay en la página.
5. Poné esa dirección en la variable `PLANILLA_GOOGLE_URL`. Cuando el local confirme los premios, poné la misma en `PUNTOS_GOOGLE_URL`. Dónde van las variables está en [Conectar la planilla de Google](#conectar-la-planilla-de-google).
6. Volvé a cargar la planilla. Arriba aparece el menú **Pet Paradise**.

La dirección del paso 4 es como una llave: con ella se puede preguntar por cualquier DNI. Va solo en esas variables: no se pasa por chat ni se sube a GitHub.

Si más adelante cambia `datos/pet-paradise.gs`, se pega de nuevo y se publica en **Implementar → Administrar las implementaciones**, con el lápiz, eligiendo una versión nueva. Así la dirección no cambia.

## La planilla

La página lee todo de una planilla con estas pestañas. Mientras no esté conectada la planilla de Google, usa el archivo `datos/productos.xlsx` de esta carpeta. La pestaña **Cómo usar** explica qué va en cada columna, y **Listas** tiene las opciones de las listas desplegables.

| Pestaña | Qué tiene |
| --- | --- |
| **Productos** | Un producto por fila: nombre, marca, animal, categoría, precio, stock, promo y foto. |
| **Datos del local** | Nombre del local, si se puede comprar en la página, WhatsApp, teléfono, email, dirección, horarios, redes, envíos, cuotas sin interés, Data Fiscal y la dirección de la página. Una fila por dato: se completa la columna Valor. |
| **Banners** | Los banners grandes del inicio: título, texto, botón, a dónde lleva y foto (elegida de una lista). |
| **Avisos de la lista** | Qué pasó con la última lista de precios. Se completa sola (ver [Lista de precios](#lista-de-precios)). |

Solo **Productos** es obligatoria. Si falta otra pestaña, o no tiene nada para publicar, la página usa los datos de ejemplo para esa parte.

- **Cambiar un precio**: el de los productos que tienen completo **Nombre en la lista** se cambia en el Excel de la lista (ver [Lista de precios](#lista-de-precios)). El de los demás, en la columna **Precio**. La planilla no acepta uno de menos de $500, por si falta un número, y la página no lo publica.
- **Cambiar cualquier otra cosa**: con el archivo de esta carpeta, se ve al guardar y recargar la página; con la planilla de Google, en uno o dos minutos.
- **Stock**: es opcional. Vacío, el producto se muestra disponible, sin decir cuántas unidades hay; con 0 aparece **Sin stock**, y con 5 o menos, "¡Últimas unidades!".
- **Animal**: Perro, Gato, Perro y gato (el producto aparece en las dos secciones, por ejemplo las camas y colchonetas) u Otras mascotas (aves, conejos, roedores y granja).
- **Marcas**: se eligen de la lista. Si es una marca nueva, se escribe igual (la planilla avisa que no está en la lista, pero la deja) y la página la agrega sola en Marcas, en los filtros y en el buscador. "Pro Plan", "ProPlan" y "PRO PLAN" cuentan como la misma. Para que también aparezca en la lista desplegable, agregala al final de la columna Marca de **Listas**.
- **Productos sin precio**: quedan con **No** en **Publicar**. Cuando les pongas el precio, cambialo a **Sí**.
- **Poner un producto en promo**: completá **Precio promo** (el precio con descuento) y **Promo hasta** (el último día, por ejemplo 31/12/2026). **Promo desde** es opcional: sin ella, la promo empieza apenas guardás. La promo empieza y termina sola en esas fechas, en hora de la Argentina, y el último día todavía vale. **Precio** sigue siendo el de siempre: durante la promo la página lo muestra tachado y calcula el descuento. Para sacar una promo antes, borrá el Precio promo.
- **Fechas de las promos**: sin **Promo hasta** la promo no se publica, porque la ley de defensa del consumidor (24.240, art. 7) pide que una oferta diga hasta cuándo vale. Lo que se publica como oferta hay que respetarlo, así que conviene cargarlas con el local. Las fechas se escriben día/mes/año, y esas dos columnas tienen formato de texto para que queden tal cual.
- **Ocultar un producto o un banner sin borrarlo**: poné **No** en **Publicar**.
- **Email y Facebook del local**: mientras estén vacíos (o digan **No**) en Datos del local, la página no los muestra, y los formularios de Contacto y del botón de arrepentimiento van solo por WhatsApp. Al completarlos, aparecen solos.
- **Envíos**: en Datos del local. **Envío gratis** lleva **Sí** si es siempre gratis dentro de la zona, un monto si es gratis a partir de una compra, o **No** si se cobra. **Zona de envío** dice hasta dónde llegan, y **Compra mínima para envíos**, el monto (o **Sí** para decir que hay un mínimo sin decir cuánto, o **No** si no piden).
- **Página web**: la dirección de la página, por ejemplo `www.milocal.com.ar`. Se completa recién cuando el local tenga su dominio. La usan Google y la foto de los enlaces compartidos. Si no está, vale la dirección temporal de Hostinger.
- **Logo Data Fiscal de ARCA**: ver [Data Fiscal](#data-fiscal).
- **Prender las compras en la página**: ver [Compras en la página](#compras-en-la-página).
- **Fotos de productos**: la columna **Foto** tiene el enlace de la foto de cada producto. Para cambiarla, se sube la nueva a Google Drive y se pega su enlace en lugar del que está. Si la columna está vacía, la página usa la de `public/productos` que tiene el código como nombre (por ejemplo `PER-0001.webp`). Si no hay ninguna, aparece "Foto próximamente". Las que terminan en `.ilustrativa.webp` muestran algo parecido, no ese producto, y la página lo aclara. Ver [Fotos de productos](#fotos-de-productos).
- **Textos de los banners**: se publican tal cual. Si un banner nombra un descuento o una fecha, hay que cambiarlo cuando cambien las promos. Los que llevan a Promociones se ocultan solos mientras no hay ninguna promo.
- **Nada de costos, proveedores ni DNI de clientes**: la planilla publicada en Google la puede ver cualquiera que tenga el enlace. Las columnas que la página no conoce no aparecen en la tienda, pero sí en la planilla publicada.

Si una fila tiene un problema, por ejemplo una categoría que no existe o un precio vacío, esa fila no se publica (o ese dato se reemplaza por el de ejemplo) y el resto sí. En la terminal donde corre `npm run dev`, o en los registros del hosting, aparece un resumen con cada problema, su pestaña y su número de fila:

```
Planilla (datos/productos.xlsx, guardada 12/12/2026, 21:02:15): 552 productos publicados, 71 ocultos, 0 sin foto · 3 banners · 1 aviso.
Planilla: Banners, fila 5 (Llegó Dogui a precio de fábrica): no tengo la foto "Perro y gato". Elegí una de la lista: Promos, Gatos, Puntos, Perros, Local, Otras mascotas.
```

## Lista de precios

Los precios salen del Excel **Lista de precios automatica**, el que arma el local con las listas de los proveedores. Como tiene los costos y las ganancias, queda en una carpeta **privada** de Google Drive: ni la página ni quien tenga el enlace de la planilla lo pueden ver. La planilla de la página tiene adentro un programa (`datos/lista-de-precios.gs`) que cada 5 minutos se fija si hay una lista nueva. Si hay, lee de la hoja **Lista ordenada** solo el nombre y el precio de venta, y cambia la columna Precio de Productos.

Para cambiar los precios:

1. Actualizá el Excel en la compu y guardalo. Siempre con Excel: Google no tiene algunas de sus fórmulas y, si se guarda desde ahí, la lista queda vacía.
2. Subilo a la carpeta de Drive, en lugar del anterior. Si en la compu está instalado [Google Drive para computadoras](https://www.google.com/drive/download/), se puede trabajar directo en esa carpeta y se sube solo al guardarlo.
3. En unos minutos cambian la planilla y la página. Para no esperar, en la planilla tocá **Lista de precios → Traer los precios ahora**.
4. Mirá la pestaña **Avisos de la lista**: dice qué lista se usó, cuántos precios cambiaron y qué quedó sin cambiar.

Para tener en cuenta:

- **Qué productos la siguen**: los que tienen completa la columna **Nombre en la lista**, con el nombre que llevan en el Excel. No importan las mayúsculas, las tildes, los espacios ni los signos. Los que no están en la lista, como los accesorios, la tienen vacía y su precio se pone a mano en la columna Precio.
- **Los que en la lista van por bulto y acá por unidad** llevan cuántas trae en **Unidades por bulto**: el precio de la lista se divide por ese número y se redondea a $100.
- **Un precio cambiado a mano** en un producto que sigue la lista dura hasta que se guarde una lista nueva.
- **Lo que no se cambia solo** queda con el precio que tenía, y aparece en los avisos: un producto que en la lista está en falta o se llama distinto, uno que está dos veces con precios distintos, o un precio que pasa a más del doble o a menos de la mitad (casi siempre es un error de la lista).
- **Las promos no cambian solas**: si sube el Precio de un producto en promo, el Precio promo queda igual y aparece un aviso.
- Si la última lista no se puede leer, siguen los precios de antes y el aviso dice por qué.

### Conectar la lista de precios

Se hace una sola vez, cuando la planilla ya está en Google (ver [Conectar la planilla de Google](#conectar-la-planilla-de-google)). Según el idioma de la cuenta, algún botón puede tener otro nombre.

1. En Google Drive, creá una carpeta para la lista, afuera de las compartidas, y subí ahí el Excel. No la compartas: tiene los costos.
2. Abrí la carpeta y copiá su dirección, la que aparece arriba en el navegador.
3. En la planilla de la página, tocá **Extensiones → Apps Script**. Borrá lo que aparece, pegá todo el contenido de `datos/lista-de-precios.gs`, poné la dirección de la carpeta en `CARPETA`, entre las comillas, y guardalo con Ctrl + S.
4. Arriba, elegí la función **preparar** y tocá **Ejecutar**. Google pide permiso para ver tus archivos de Drive, cambiar esta planilla y correr solo: se acepta como en el paso 3 de la [planilla de puntos](#conectar-la-planilla-de-puntos), y antes de **Continuar** hay que marcar **Seleccionar todos**. Abajo tiene que decir "Listo" y cuántos precios cambiaron; si no aparece, tocá **Ejecutar** de nuevo.
5. Volvé a cargar la planilla. Arriba aparece el menú **Lista de precios**.

El programa usa el permiso de quien lo instaló, y cualquiera que pueda editar la planilla puede cambiarlo. Por eso el enlace de la planilla va siempre como **Lector**, y como **Editor**, solo gente de confianza.

Si más adelante cambia `datos/lista-de-precios.gs`, se pega de nuevo con la dirección de la carpeta y se ejecuta **preparar**. Si la planilla pasa a otra cuenta de Google, hay que repetir los pasos con esa cuenta.

## Compras en la página

Se cambia en la pestaña **Datos del local**, en el dato **Compras en la página**:

- **No** (como está ahora): la página es un catálogo. No hay carrito, y los productos tienen el botón **Consultar** por WhatsApp. Si alguien entra por un enlace viejo al carrito, ve un aviso de "Próximamente" con el botón de WhatsApp.
- **Sí**: vuelve el carrito, con el pedido por WhatsApp.

Si la planilla no tiene ese dato, la página queda como catálogo. Para vender de verdad falta el pago online (ver [Próximos pasos](#próximos-pasos)). Los puntos no dependen de esto: andan igual con el catálogo.

## Puntos por DNI

Al cobrar, el local le pregunta el DNI a la persona y lo carga en la **planilla de puntos** con lo que pagó: los puntos se suman solos. El cliente entra a **Puntos** en la página, pone su DNI, sin contraseña, y ve cuántos tiene y qué puede canjear. Desde la página no se pide nada: va al local, muestra el documento y lo canjea ahí.

La planilla de puntos es otra, aparte de la de productos, y es **privada**, porque tiene DNI de clientes y lo que pagó cada uno. La página no la puede abrir: le pregunta a un programa que la planilla tiene adentro (`datos/puntos.gs`), que contesta solo cuántos puntos tiene el DNI consultado, cada cuántos pesos se suma 1 punto y los premios.

| Pestaña | Qué tiene |
| --- | --- |
| **Cargar puntos** | Un renglón por compra: el DNI, lo que pagó y, si canjea, el premio que se lleva. Los puntos, los que le quedan, los avisos y la fecha se completan solos. |
| **Premios** | Los premios que se ven en la página y cuántos puntos cuesta cada uno. |
| **Valor del punto** | Cada cuántos pesos se suma 1 punto. Se cambia agregando un renglón con el día desde el que vale: los puntos ya sumados quedan como están. |
| **Cartel** | El aviso para imprimir y poner en la caja. |
| **Cómo usar** | La explicación para quien atiende. |

Mientras no esté conectada, la página publicada no nombra los puntos en ningún lado. En la compu, con `npm run dev`, se ven con clientes inventados (`datos/puntos-ejemplo.xlsx`): se puede probar con los DNI 88888888, 81234567, 82222222 y 83333333.

Para tener en cuenta:

- **Quien sabe un DNI puede ver cuántos puntos tiene esa persona**, porque no hay contraseña. No ve nada más: ni las compras ni el nombre, que no se carga. Por eso los premios se entregan solo con el documento en la mano.
- La página frena a quien hace más de 30 consultas en 10 minutos.
- **Hay que avisar para qué se usa el DNI antes de pedirlo** (Ley 25.326, art. 6, y Resolución AAIP 14/2018). Para eso están el cartel de la caja y el texto "Qué hacemos con tu DNI" de la página, que dicen lo mismo: si cambia uno, hay que cambiar el otro (`src/app/puntos/page.tsx`). Si un cliente pide ver sus datos, hay 10 días corridos para mostrárselos; si pide corregirlos o borrarlos, 5 días hábiles (arts. 14 y 16).
- La ley también pide inscribir la base en el Registro Nacional de Bases de Datos Personales de la [AAIP](https://www.argentina.gob.ar/aaip/datospersonales/tramites). Conviene verlo con el contador del local.
- **La planilla de verdad nunca va a GitHub**, que es público. El `.gitignore` frena todo lo que tenga "puntos" en el nombre dentro de `datos`, menos la de ejemplo y el programa.

### Conectar la planilla de puntos

Se hace una sola vez, mejor con la cuenta de Google del local. Según el idioma de la cuenta, algún botón puede tener otro nombre.

1. Subí `datos/Puntos Pet Paradise.xlsx` a Google Drive, abrila y tocá **Archivo → Guardar como Hojas de cálculo de Google**. Se abre una copia: es la que se usa. Borrá el `.xlsx` de Drive para no confundirlas.
2. En la planilla, tocá **Extensiones → Apps Script**. Borrá lo que aparece, pegá todo el contenido de `datos/puntos.gs` y guardalo con Ctrl + S.
3. Arriba, elegí la función **preparar** y tocá **Ejecutar**. Google pide permiso para que el programa use tus planillas: tocá **Revisar permisos** y elegí la cuenta. También avisa que no verificó la aplicación: es normal, porque es el programa que acabás de pegar. Tocá **Ir a** (el nombre del proyecto), que a veces está adentro de **Configuración avanzada**, y al final **Continuar**. Abajo tiene que decir "La planilla de puntos anda bien"; si no aparece, tocá **Ejecutar** de nuevo.
4. Tocá **Implementar → Nueva implementación**. Al lado de "Seleccionar tipo", en el engranaje, elegí **App web**. En **Ejecutar como**, dejá **Yo**. En **Usuarios con acceso**, elegí **Cualquiera**, no la opción que pide una cuenta de Google. Tocá **Implementar**. Si Google vuelve a pedir permiso (**Autorizar acceso**), aceptalo como en el paso 3. Copiá la **URL** de la app web, que termina en `/exec`; el ID que aparece arriba no sirve.
5. Abrí esa dirección en el navegador. Tiene que decir "La planilla de puntos anda bien: 1 punto cada $100 y 4 premios para canjear."
6. En la planilla, cambiá los premios de ejemplo de **Premios** por los del local y revisá **Valor del punto**. Va antes de publicar, porque lo que se publica hay que cumplirlo.
7. Poné la dirección del paso 4 en la variable `PUNTOS_GOOGLE_URL`, en el mismo lugar que `PLANILLA_GOOGLE_URL` (ver [Conectar la planilla de Google](#conectar-la-planilla-de-google)), y volvé a publicar la página.
8. En la página, entrá a **Puntos** y consultá el DNI 88888888, que está inventado: tiene que tener 650 puntos. Después borrá lo escrito en los renglones amarillos de **Cargar puntos**.
9. Para que cargue otra persona, tocá **Compartir** y agregá su cuenta de Google como **Editor**. Nunca la pongas en **Cualquier persona con el enlace**.

La dirección del paso 4 es como una llave: con ella se puede preguntar por cualquier DNI, sin el freno de la página. Va solo en esa variable: no se pasa por chat ni se sube a GitHub.

Si más adelante cambia `datos/puntos.gs`, se pega de nuevo y se publica en **Implementar → Administrar las implementaciones**, con el lápiz, eligiendo una versión nueva. Así la dirección no cambia. Lo que se carga en la planilla no necesita nada de esto.

Si la página dice "No pudimos ver tus puntos", en los registros del hosting aparece el motivo: que Google no contestó, que la aplicación web no quedó abierta para cualquiera (paso 4) o que a la planilla le falta una pestaña. Los premios se siguen viendo mientras tanto, y cuando se arregla vuelve sola.

## Data Fiscal

Es el logo con código QR que ARCA (la ex AFIP) les pide a los sitios que venden: lleva a los datos del comercio. El contador del local dice si corresponde también mientras la página sea un catálogo. Se consigue con la clave fiscal del dueño, cuando la página ya tiene su dirección definitiva:

1. En [ARCA](https://www.arca.gob.ar), con clave fiscal (nivel 2 o más), entrá al servicio **Formulario 960 D** y elegí el CUIT del local. Si el servicio no aparece, se agrega en el **Administrador de Relaciones de Clave Fiscal**.
2. Elegí **Banner en sitio web**, escribí la dirección de la página y guardala. ARCA muestra un código que empieza con `<a href=`.
3. Copialo entero y pegalo en el dato **Data Fiscal** de la pestaña Datos del local. El logo aparece abajo de todo, en todas las páginas.

Si cambia la dirección de la página, hay que sacar el código de nuevo. Los pasos oficiales están en [argentina.gob.ar](https://www.argentina.gob.ar/servicio/obtener-el-formulario-de-data-fiscal).

## Fotos de productos

Para cambiar la foto de un producto, o ponerle una a uno nuevo, hay dos formas. Si tiene las dos, se ve la de Google Drive.

- **Desde la planilla, con Google Drive**: es la más fácil y no hace falta volver a publicar la página. Ver [Fotos desde Google Drive](#fotos-desde-google-drive).
- **Con el recortador**: la foto queda sin fondo y prolija, como las que ya están. Ver [Fotos con el recortador](#fotos-con-el-recortador).

Todos los productos publicados tienen foto (cargadas el 12/12/2026). Hay de dos tipos:

- **De la marca** (`PER-0001.webp`): el envase, sacado del sitio de la marca o de quien la distribuye. A veces es el de otro tamaño de la misma línea, y la ficha del producto lo aclara. Esas fotos son de las marcas: conviene confirmar con cada distribuidora que el local las puede usar, o pedirle su material para comercios.
- **Ilustrativas** (`PER-0372.ilustrativa.webp`): una foto libre de algo parecido, para lo que no tiene foto oficial (correas, camas, ropa, semillas y algunos alimentos). La página les pone el cartel **Foto ilustrativa**. También van así los antiparasitarios cuando la marca solo publica la caja de otro peso: la foto va recortada, sin el peso ni la dosis, para que nadie se confunda.

Las ilustrativas conviene cambiarlas por fotos del producto que vende el local. Con pegar el enlace de la nueva en la planilla, o guardarla con el código (`PER-0372.webp`), alcanza: le gana a la ilustrativa y el cartel se va solo.

La columna **Foto** de la planilla ya trae el enlace de la foto que tiene cada producto (`https://petparadisedemo.vercel.app/productos/PER-0001.webp`), para poder abrirla desde ahí. También sirve para usar la foto de otro producto: se copia su enlace. La página mira solo el nombre del archivo, así que esos enlaces siguen sirviendo si cambia la dirección de la página. En ese caso, para poder abrirlos desde la planilla, cambiá el comienzo de todos juntos con **Buscar y reemplazar**.

### Fotos desde Google Drive

1. En Google Drive, creá una carpeta para las fotos y compartila (una sola vez): clic derecho en la carpeta → **Compartir** → en **Acceso general**, elegí **Cualquier persona con el enlace**, como **Lector**. Todo lo que se sube ahí queda compartido. Según el idioma de la cuenta, Google dice "enlace" o "vínculo".
2. Subí la foto a esa carpeta.
3. Clic derecho en la foto (no en la carpeta) → **Compartir** → **Copiar enlace**.
4. Pegalo en la columna **Foto** del producto, en lugar del enlace que está. En uno o dos minutos se ve en la página. Para volver a la foto de antes, borralo.

La página la muestra achicada, para que cargue rápido, pero no le saca el fondo: conviene que el producto salga entero, de frente, sobre un fondo liso y claro. Cada foto queda guardada hasta un mes, así que para cambiarla hay que subir otra y pegar el enlace nuevo, no reemplazar el archivo en Drive.

Si en vez de la foto aparece "Foto próximamente", o no está compartida, o el enlace es el de la carpeta. Cuando se arregla, aparece sola.

### Fotos con el recortador

Para que las fotos nuevas se vean iguales y prolijas (sin fondo, con buena luz y del mismo tamaño), se pasan por el **recortador**, un programa que quedó instalado en esta compu, aparte de la página (`PetParadise-herramientas`, en tu carpeta de usuario).

1. **Conseguí la foto.** Lo mejor es la foto oficial del producto: pedísela a la distribuidora o a la marca. Si no hay, sacala con la caja de luz: el producto entero, de frente, sin que lo tape nada (tampoco la mano), sobre el fondo liso y con un poco de espacio alrededor. Si en la foto aparecen otras cosas, recortala antes con cualquier programa de fotos.
2. **Guardala** en la carpeta `fotos-originales` (dentro de `web`; si no existe, creala) con el código del producto como nombre, por ejemplo `PER-0001.jpg`. Esa carpeta no se sube a la página: conviene tener una copia de las originales en otro lado, por ejemplo en Google Drive.
3. **Pasala por el recortador.** En una terminal abierta en la carpeta `web`, corré:

   ```
   & "$HOME\PetParadise-herramientas\recorte-de-fotos\venv\Scripts\python.exe" scripts\recortar_fotos.py
   ```

   Procesa las fotos nuevas y las que cambiaron (para rehacer todas, agregá `--todas`). Tarda unos segundos por foto.
4. **Revisalas** en `fotos-originales\_antes-y-despues.jpg`, que muestra cada foto antes y después. Si a alguna le falta un pedazo (pasa cuando el paquete no entra entero en la foto), sacá otra; o, para usarla entera, sin sacarle el fondo y solo con la luz corregida, volvé a correr el comando agregando al final `--sin-recorte PER-0001` (varios códigos, separados por comas). Esa elección queda anotada hasta que cambies la foto.
5. **Listo.** Las fotos quedan en `public/productos` como `PER-0001.webp` y la página las encuentra solas por el código (la columna **Foto** puede quedar vacía, o con el enlace que ya trae). Se suben a la página con el resto de los cambios. Si reemplazaste una foto por otra con el mismo nombre, quien ya había visto la anterior puede tardar en ver la nueva: hasta una hora en Vercel y hasta una semana en Hostinger. Si tiene que verse ya, subí la foto a Google Drive y pegá su enlace en la planilla.

Si hay que instalar el recortador en otra compu (hace falta [Python](https://www.python.org/downloads/) 3.10 o más nuevo):

```
python -m venv "$HOME\PetParadise-herramientas\recorte-de-fotos\venv"
& "$HOME\PetParadise-herramientas\recorte-de-fotos\venv\Scripts\python.exe" -m pip install onnxruntime numpy pillow
```

Y bajá el modelo [isnet-general-use.onnx](https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx) (unos 170 MB) a la carpeta `PetParadise-herramientas\recorte-de-fotos\modelos`. No lo pongas dentro de `web`: es muy grande para GitHub.

## Conectar la planilla de Google

Con la tienda online, la planilla se edita en Google y la página la lee sola. Se configura una sola vez:

1. Subí `datos/productos.xlsx` a Google Drive, abrilo y tocá **Archivo → Guardar como Hojas de cálculo de Google**. Se abre una copia: es la que se usa, porque la otra no puede llevar el programa de la [lista de precios](#lista-de-precios). Borrá el `.xlsx` de Drive para no confundirlas. Las pestañas tienen que quedar con sus nombres tal cual.
2. En la copia, tocá **Compartir**. En **Acceso general**, elegí **Cualquier persona con el enlace**, como **Lector**. Como **Editor**, agregá solo el Gmail de quienes la van a cambiar.
3. Tocá **Copiar enlace**. Empieza con `https://docs.google.com/spreadsheets/d/`.
4. Poné ese enlace en la variable `PLANILLA_GOOGLE_URL`:
   - En Vercel: en el proyecto, **Environment Variables**. Después hay que volver a publicar la página (**Deployments** → los tres puntos del último → **Redeploy**).
   - En Hostinger: en el panel de la página, **Variables de entorno**, y después **Redeploy** (ver [Publicar en Hostinger](#publicar-en-hostinger)).
   - Para probar en la compu: creá en esta carpeta el archivo `.env.local` con la línea `PLANILLA_GOOGLE_URL=<el enlace>` y volvé a prender `npm run dev`.
5. Para que los precios salgan de la lista del local, seguí con [Conectar la lista de precios](#conectar-la-lista-de-precios).

Los cambios aparecen en uno o dos minutos: la página mira la planilla en cada visita, como mucho una vez por minuto. El primero que entra después de un cambio puede ver lo anterior unos segundos, hasta que la página se corrige sola. Los que siguen ya ven lo nuevo.

Va siempre el enlace de esta planilla, nunca el de una con costos o ganancias: quien tenga el enlace la puede ver entera.

También sirve el enlace de **Archivo → Compartir → Publicar en la Web** (con **Documento completo**), pero Google tarda hasta 5 minutos más en actualizarla.

Para volver a usar el archivo de esta carpeta, borrá la variable (o el `.env.local`) y volvé a prender `npm run dev`: si no, Next no se da cuenta.

Si algo falla:

- Si Google no responde o la planilla queda rota (por ejemplo, sin la fila de títulos o sin ningún producto), la página sigue mostrando la última versión que pudo leer, y en los registros aparece qué pasó. Cuando se arregla, vuelve sola y avisa: "Planilla de Google: se volvió a leer bien."
- Esa última versión sigue estando aunque el servidor se reinicie. Solo empieza de cero al volver a publicar el sitio, así que conviene publicar cuando la planilla está bien: si no se puede leer, la publicación falla y queda en línea la anterior.

## Publicar en Hostinger

La página está publicada ahí desde el 26/12/2026, en una dirección temporal hasta que se conecte el dominio. Ya quedó configurada: cada cambio que se sube a GitHub se publica solo, en unos 2 minutos. Estos pasos son por si hay que hacerlo de nuevo o para otra página. El panel está en inglés:

1. En **Websites**, tocá **Add website** (o **Continue**, si recién compraste el plan) y contestá: **No** (no hay un sitio para mudar), **I'm a developer or I use a coding agent**, **Push your code, we host it**, **Continue with temporary domain** y **South America (Brazil)**, que es el servidor más cercano.
2. Elegí **Import your Git repository** → **Connect with GitHub**, dale acceso solo a este repositorio (**Only select repositories**), elegilo y dejá la rama `main`.
3. Revisá la configuración. Detecta casi todo solo, pero propone Node 22 y `npm run build`: hay que cambiar esos dos.

   | Dato | Valor |
   | --- | --- |
   | Framework | Next.js |
   | Rama | `main` |
   | Versión de Node.js | 24.x |
   | Directorio raíz | `web` |
   | Comando de compilación | `npm run build:hostinger` |
   | Gestor de paquetes | npm |
   | Directorio de salida | `.next` |

4. En **Environment variables**, cargá `PLANILLA_GOOGLE_URL` y, si los puntos ya están confirmados, `PUNTOS_GOOGLE_URL`.
5. Tocá **Deploy** y revisá la página en la dirección temporal. Cuando esté bien, conectá el dominio desde el panel de la página (**Domains** → **Connect domain**).
6. Con el dominio andando, agregá en la planilla, en Datos del local, la fila **Página web** con esa dirección. Si no, los enlaces que se comparten y lo que lee Google siguen apuntando a la temporal.
7. Para que Google la encuentre antes, cargala en [Google Search Console](https://search.google.com/search-console) y mandale el mapa del sitio, que es la dirección de la página con `/sitemap.xml` al final. En la dirección temporal no sirve: Hostinger no deja entrar a Google.

El comando tiene que ser `build:hostinger` y no `build`: `build` usa Turbopack, y desde Next.js 16.3.3 los servidores de Hostinger no pueden compilar así ([lo explican acá](https://www.hostinger.com/support/how-to-fix-next-js-16-turbopack-build-errors-on-hostinger/)).

- **Avisos normales**: el registro del armado repite `Attempted to load @next/swc-linux-x64-gnu, but an error occurred`. No es una falla: ese servidor usa un Linux más viejo y Next.js sigue con otra versión de esa pieza.
- **Vulnerabilidades**: si el panel avisa que hay (**Fix vulnerabilities**), casi siempre es una versión vieja de Next.js. En vez de usar **Auto-fix**, actualizala acá, probá la página y subí el cambio, para que quede en GitHub: `npm install --save-exact next@latest` y `npm install --save-dev --save-exact eslint-config-next@latest`. El mail que manda Hostinger puede llegar cuando ya está arreglado: lo que vale es la fecha y el resultado de la última revisión, en **Security** → **Vulnerabilities**.

## Dónde se cambia cada cosa

| Qué | Dónde |
| --- | --- |
| Precios | El Excel de la [lista de precios](#lista-de-precios). Los de productos que no están ahí, planilla, pestaña Productos |
| Productos: nombre, marca, stock, promos y fotos | Planilla, pestaña Productos (las fotos que no están en la planilla, en `public/productos`) |
| Cómo quedan las fotos de productos (tamaño, margen, luz y sombra) | `scripts/recortar_fotos.py` |
| Si se puede comprar en la página, con el carrito | Planilla, pestaña Datos del local (Compras en la página) |
| Nombre del local, WhatsApp, email, teléfono, dirección, horarios, redes, envíos, cuotas y Data Fiscal | Planilla, pestaña Datos del local |
| Dirección de la página | Planilla, pestaña Datos del local (Página web); mientras no esté, `src/config/store.ts` (`website`) |
| Palabras que entiende el buscador ("piedritas", "comida", "gatitos") | `src/data/search-words.ts` |
| Imagen de los enlaces compartidos | `src/lib/share-image.ts` (el diseño) y `src/assets/compartir.jpg` (la foto de las páginas que no son de un producto) |
| Títulos y descripciones para Google y los enlaces compartidos | `src/lib/seo.ts`, `src/components/catalog/SpeciesPage.tsx` (secciones) y el `metadata` de cada página |
| Ícono de la pestaña y el que queda al agregar la página a la pantalla del celular | `src/app/icon.svg` y `favicon.ico`; `src/app/apple-icon.png` |
| Cómo se cuentan los envíos (los textos) | `src/lib/shipping.ts` |
| Medios de pago (pie de página, inicio y fichas) | `src/config/store.ts` (`payments`) |
| Logo del local (PNG sin fondo; va en el encabezado, el menú del celular y el pie) | `src/assets/logo.png`: se reemplaza por otro con el mismo nombre y el ancho se ajusta solo |
| Banners del inicio | Planilla, pestaña Banners |
| Puntos de los clientes, premios y cada cuántos pesos se suma 1 punto | Planilla de puntos, la privada (ver [Puntos por DNI](#puntos-por-dni)) |
| Datos de respaldo, los que se usan si la planilla no trae ese dato (los de contacto ya son los del local) | `src/config/store.ts` y `src/data/banners.ts` |
| Franja "Versión de prueba" (apagada) y año del pie de página | `src/config/store.ts` (`demoMode` y `copyrightYear`) |
| Fotos que se pueden elegir para los banners | `src/data/banners.ts` (y la hoja Listas) |
| Secciones por mascota (Perros, Gatos, Otras mascotas) | `src/lib/species.ts` |
| Categorías | `src/data/categories.ts` |
| Color de cada marca (las marcas nuevas salen solas de la planilla) | `src/data/brands.ts` |
| Fotos de animales | `src/data/images.ts` |
| Colores y tipografías | `src/app/globals.css` |

Una marca nueva usa uno de los colores de la lista, siempre el mismo. Para elegirle otro, sumala en `src/data/brands.ts`. La página muestra solo las marcas que tienen productos publicados (en el menú Marcas, las 12 con más productos; en el inicio, las 9).

## Qué es de ejemplo y hay que reemplazar

- Los datos de contacto ya son los del local: WhatsApp, teléfono, dirección, horarios, Instagram y logo. Faltan el email y el Facebook, que no se muestran hasta completarlos (pestaña Datos del local).
- Los banners. Los productos y los precios ya son los del Excel del local; los que no tienen precio quedaron sin publicar.
- Los premios y el valor del punto, en la planilla de puntos: hay que confirmarlos con el local antes de conectarla, porque lo que se publica hay que cumplirlo.
- Envíos: son sin cargo hasta unas 10 cuadras del local (16/12/2026), y si es más lejos se consulta por WhatsApp. Falta confirmar la compra mínima: la página dice que hay, como el Instagram del local, sin decir de cuánto. Las cuotas sin interés están en **No** hasta que el local las confirme (pestaña Datos del local).
- El logo Data Fiscal no se muestra hasta cargar el código de ARCA (ver [Data Fiscal](#data-fiscal)).
- Las fotos que dicen "Foto ilustrativa": cambiarlas por fotos de lo que vende el local. Las de las marcas, confirmarlas con las distribuidoras.
- Los pedidos no se guardan en la página: llegan al WhatsApp del local.
- El texto del botón de arrepentimiento conviene revisarlo con el contador o el abogado del local.

## Próximos pasos

1. Completar los datos que faltan del local: el email y el Facebook, para que aparezcan en la página, la compra mínima de los envíos y el código de Data Fiscal.
2. Completar los productos que no tienen precio (en la planilla, con Publicar No).
3. Registrar el dominio a nombre del local, conectarlo en [Hostinger](#publicar-en-hostinger) y ponerlo en la planilla (Página web).
4. Los puntos: confirmar con el local los premios, cada cuántos pesos se suma 1 punto y si los puntos vencen (por ahora, no vencen), y [conectar la planilla](#conectar-la-planilla-de-puntos).
5. Más adelante, cuando el local lo quiera (por ahora, la página es un catálogo): carrito y pago online con Mercado Pago, con la cuenta a nombre del local. Los pedidos se guardan en una base de datos privada, nunca en la planilla publicada, y el local los ve en un panel con los datos de entrega y si están pagados.

## Créditos de las fotos

- Animales, banners, imagen de los enlaces compartidos y fotos ilustrativas de productos: [Unsplash](https://unsplash.com) (licencia Unsplash).
- Alpiste y mijo: Steve Hurst, USDA-NRCS PLANTS Database (dominio público), de [Wikimedia Commons](https://commons.wikimedia.org). El fondo está cambiado.
- Envases de productos: fotos oficiales de cada marca o de quien la distribuye. Las marcas, los envases y esas fotos son de sus dueños.
- Recortador: modelo ISNet `isnet-general-use` (licencia Apache 2.0, del proyecto [rembg](https://github.com/danielgatis/rembg)) con [ONNX Runtime](https://onnxruntime.ai) (licencia MIT).

## Para quien programe

Next.js 16 (App Router con Cache Components), React 19, TypeScript y Tailwind CSS 4.

- `npm run build`: compila la versión de producción.
- `npm run build:hostinger`: lo mismo con webpack, para Hostinger, que además le agrega `output: "standalone"` a la configuración. `datos`, `public/productos` y las imágenes de `src/assets` que lee el servidor entran solas en esa versión, porque el código las nombra.
- `npm run lint`: revisa el código.

Cómo se lee la planilla:

- `src/lib/planilla-source.ts` decide de dónde sale: de la planilla de Google si está `PLANILLA_GOOGLE_URL`, o de `datos/productos.xlsx`. La lectura del archivo queda en caché (`"use cache"`) con la fecha de modificación como parte de la clave: si se guarda la planilla, se vuelve a leer. Si no, se vuelve a leer cada hora, por las promos (ver más abajo). La última lectura buena de la de Google se guarda con `unstable_cache`, que en Vercel es la misma para todos los servidores y no se pierde cuando se reinician. Next.js tiene que correr desde esta carpeta (`process.cwd()`), porque las rutas se arman desde ahí.
- Las páginas quedan guardadas ya armadas, y se arman de nuevo cuando cambia la planilla de Google (si no cambia, una vez por día). Cada una lleva la versión de la planilla con la que se armó, en la etiqueta `<meta name="planilla">` y en una marca (`versionTag`). En cada visita, `src/components/layout/KeepUpToDate.tsx` le pregunta la versión de ahora a `src/app/api/planilla/route.ts`. Si es otra, esa ruta vence todas las páginas que tienen la marca vieja, y el componente trae de nuevo la que se está viendo, sin recargarla. Con `datos/productos.xlsx` no hace falta: las páginas no llevan versión ni preguntan nada.
- `src/lib/google-sheets.ts` convierte el enlace que pega el local (el de "Publicar en la Web" o el de compartir) en el de descarga en `.xlsx`. Si es el de un programa (`script.google.com`), le agrega `?datos=pagina`: contesta un JSON `{ hojas: [{ sheet, data }] }`, con la misma forma que devuelve `read-excel-file`, o `{ error }`, y de ahí en más se lee igual que el `.xlsx`.
- `datos/pet-paradise.gs` corre en Google, adentro del [Google Sheets del local](#el-google-sheets-del-local). `armarLista_` hace las mismas cuentas que las fórmulas del Excel de la lista. La lista se arma con `onEdit`, que Google llama sola y no necesita permiso; los precios los pasa `revisar`, cada 5 minutos, y solo si la lista quedó igual que en la vuelta anterior. Cuando contesta a la página (`doGet` y `doPost`), Google no da ninguna planilla por abierta: se busca por el código que guardó `preparar`.
- `src/lib/planilla-workbook.ts` reparte las pestañas entre `planilla.ts` (productos), `planilla-local.ts` (datos del local) y `planilla-banners.ts`. Ninguno lee archivos, así que sirven igual para el Excel de esta carpeta o la planilla de Google. Aceptan varios títulos de columna para cada dato (por ejemplo "Precio", "Precio de venta" o "PVP"), y montos escritos como `38.900` o `$ 38.900,50`, si la celda es texto. El precio más bajo que se publica es `MIN_AMOUNT`, en `planilla.ts`: si el local vende algo más barato, hay que bajarlo ahí y en la validación de la columna Precio.
- La página no sabe nada de la lista de precios: lee la columna Precio, como siempre. El que la cambia es `datos/lista-de-precios.gs`, que corre en Google, adentro de la planilla. Al Excel lo lee por dentro (un `.xlsx` es un `.zip` con un archivo de texto por hoja), con los valores que dejó guardados Excel, porque al abrirlo Google rehace las cuentas y no tiene `SORTBY`. Los productos se buscan por el nombre, sin mirar tildes, espacios, mayúsculas ni signos (`clave_`).
- Las promos se resuelven al leer la planilla (`parsePromo`, en `planilla.ts`), con el día de hoy en la Argentina (`argentinaToday`, en `src/lib/dates.ts`): fuera de sus fechas, el producto queda con su precio y sin `promo`. Por eso la lectura del archivo se renueva cada hora (`cacheLife("hours")`), y la de Google, que se renueva cada minuto, cambia de versión cuando una promo empieza o termina: las páginas se arman de nuevo como con cualquier cambio de la planilla. `new Date()` se puede usar ahí porque corre dentro de `"use cache"` o de `unstable_cache`. `planilla-workbook.ts` saca los banners que llevan a Promociones cuando no hay ninguna. Las fechas se escriben con funciones propias (`shortDate` y `longDate`), sin `Intl`, para que salgan iguales en el servidor y en el navegador.
- El buscador (`src/lib/search.ts`) compara raíces de palabras: "perros" y "perra" son "perr". Cada búsqueda recorre todos los productos (unos 10 ms). Si una palabra no está en ninguno, prueba con la que más se le parece por cómo suena y por cuántas letras cambian. Nunca muestra algo para otra mascota. Lo que devuelve además de los productos (`corrected`, `similar`, `missing`, `partial`) es para que `/buscar` aclare qué está mostrando.
- `src/lib/seo.ts` arma lo que se ve afuera de la página: la imagen y los textos de los enlaces compartidos (Open Graph) y los datos para Google (JSON-LD). Todas las direcciones salen de `store.website`. `sitemap.ts` y `robots.ts`, en `src/app`, también.
- `src/app/fotos/compartir/[imagen]/route.ts` arma con `sharp` la imagen de cada enlace en el momento, en 1200 × 630 y JPG, y el CDN la guarda un día. Sin precio, porque WhatsApp guarda la que ya mostró. Los productos con foto ilustrativa llevan la imagen general, para que nadie crea que es la del producto.
- Al pasar de una página a otra, Next.js no borra la anterior: la deja escondida (`cacheComponents` usa `<Activity>`). Por eso, para saber qué página se está viendo no alcanza con buscar algo en el documento: hay que usar un efecto, como `WhatsAppMessage` (`src/components/layout/WhatsAppButton.tsx`), que cambia el mensaje del botón flotante.
- `src/app/error.tsx` se ve si falla una página, y `src/app/global-error.tsx`, si falla hasta el encabezado. Los encabezados de seguridad están en `next.config.ts`.
- `src/lib/catalog.ts` es lo único que usa el resto de la página para pedir los datos: `getProducts()`, `getStore()` y `getBanners()`, desde los componentes del servidor. Los componentes del cliente leen los datos del local con `useStore()`, de `src/components/layout/StoreProvider.tsx`, que se carga en `src/app/layout.tsx`.
- `src/app/producto/[slug]/page.tsx` y `src/app/marcas/[marca]/page.tsx` usan `ensureStatic = "navigation"`: la primera visita a un producto o una marca que se agregó después de publicar el sitio espera a que se arme su página, en vez de recibir un "no encontrado" hecho con los datos viejos. Y cuando de verdad no está, ese aviso se guarda 5 minutos como mucho (`src/lib/not-found.ts`), por si se publica después. Las categorías no lo necesitan: son una lista fija del código y se arman todas al compilar.
- Las marcas salen de la columna Marca (`findBrand`, en `planilla.ts`). Se comparan sin tildes, espacios, guiones ni mayúsculas (`brandKey`), y las que no están en `src/data/brands.ts` se suman con el nombre como está escrito la primera vez. `getBrands()`, de `catalog.ts`, junta las dos.
- Las fotos de Google Drive se ven desde `src/app/fotos/[foto]/route.ts`, no directo desde Google, que corta cuando hay muchas visitas. Esa ruta entrega solo las que están en la planilla, achicadas a 900 px en WebP, y el CDN guarda cada una 30 días. El nombre lleva el código del producto y el final del código de Drive: al cambiar el enlace cambia el nombre, y nadie sigue viendo la anterior. El código completo no llega al navegador (`drivePhotos`). Si Google no la entrega, la ruta manda a "Foto próximamente" por un minuto y lo anota en los registros. La primera dirección de Google que se usa (`lh3.googleusercontent.com/d/...`) no está documentada; si deja de andar, se usa la miniatura de Drive (`src/lib/google-drive.ts`).
- El logo Data Fiscal (`store.dataFiscal`) va en el pie. De lo que pegan en la planilla se toma solo el enlace, y solo si es de `arca.gob.ar` o `afip.gob.ar`. La imagen sale del sitio de ARCA, como en el código que ellos dan.
- `store.onlineShop` (de "Compras en la página") prende el carrito, y `pointsEnabled()` (de `src/lib/puntos-source.ts`), los puntos. Lo que está apagado no aparece en el encabezado, los menús, el pie, el inicio ni los productos; `/carrito` o `/puntos` muestran `ShopComingSoon`, y `planilla-workbook.ts` saca los banners que llevan ahí (`isOffLink`, en `src/lib/shop.ts`).
- `src/config/store.ts` y `src/data/banners.ts` tienen los datos de respaldo, que se usan cuando la planilla no trae ese dato. Los de contacto de `store.ts` ya son los del local, salvo el email y el Facebook, que están en `null` y no se muestran. Los banners siguen siendo de ejemplo.
- Los puntos: `src/lib/puntos-source.ts` le hace un POST con `{ "dni": "…" }` a la aplicación web de Apps Script (`doPost`, en `datos/puntos.gs`), que contesta `{ valor, premios, puntos }`, o `{ error }`. Sin DNI contesta solo la parte pública, que se guarda 5 minutos para armar `/puntos`. La consulta de un DNI (`src/app/api/puntos/route.ts`) nunca se guarda, y el DNI viaja en el cuerpo del pedido, no en la dirección, para que no quede en registros ni en historiales. Los puntos los calculan las fórmulas de la planilla: el programa solo suma la columna Puntos de ese DNI. El freno de 30 consultas vive en la memoria de cada servidor, así que complica las pruebas masivas pero no las impide.
- `src/components/product/ProductPhoto.tsx` muestra las `.webp` de `public/productos` tal cual, sin el optimizador de imágenes: son cientos, y el plan gratis de Vercel incluye 5.000 transformaciones por mes (al pasarse, las fotos nuevas no se ven). Por eso tienen que estar ya livianas: las cargadas miden hasta 800 px y pesan 36 KB en promedio. Las `.jpg` y `.png` sí pasan por el optimizador. `next.config.ts` hace que el navegador las guarde una hora.
- `scripts/recortar_fotos.py` (Python, aparte de Next): saca el fondo con ISNet por ONNX Runtime, corrige el balance de blancos, el contraste y la luz, saca el color del fondo de los bordes y arma un `.webp` de 900 × 900 con transparencia, el producto al 84 % y una sombra suave. Anota lo que ya procesó en `fotos-originales/.procesadas.json` (tamaño y fecha del archivo, y si va entera).
