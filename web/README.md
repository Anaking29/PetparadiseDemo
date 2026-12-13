# Pet Paradise · tienda online (prototipo)

Prototipo de la tienda, con los productos del local (pasados de su Excel el 10/12/2026, con los precios de venta del 12/12/2026). Por ahora funciona como **catálogo**: muestra los productos y los precios, y las consultas van por WhatsApp. El carrito, las cuentas y la tienda de puntos están hechos como demo y se prenden desde la planilla (ver [Compras en la página](#compras-en-la-página)).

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

- **Catálogo** (como está ahora): sin carrito, cuentas ni puntos. Cada producto tiene un botón **Consultar** que abre WhatsApp con el nombre y el código del producto.
- **Inicio**: carrusel de destacados, accesos a Perros, Gatos y Otras mascotas, categorías, promos de la semana y más vendidos (si los hay), marcas y datos del local (con las compras prendidas, también la tienda de puntos).
- **Perros**, **Gatos** y **Otras mascotas** (aves, conejos y roedores, animales de granja): categorías (alimento seco y húmedo, snacks, juguetes, accesorios, piedras sanitarias, antiparasitarios), filtros y orden por precio. Las categorías sin productos no aparecen, y las listas largas se ven de a 24 productos, con un botón **Ver más productos**.
- **Marcas**, **Promociones**, buscador y ficha de cada producto, con precio por kilo y cuotas (y los puntos que suma, con las compras prendidas).
- **Carrito** (con las compras prendidas): pide nombre, celular y dirección de entrega (la dirección, solo si es envío) y manda el pedido por WhatsApp con todos esos datos. El pago con Mercado Pago figura como "Próximamente".
- **Tienda de puntos** y **Mi cuenta** (con las compras prendidas): sumar puntos, canjearlos por cupones y ver el historial.
- **Contacto**: formulario que arma el mensaje de WhatsApp, datos del local, envíos y retiro.
- **Botón de arrepentimiento** (Ley 24.240), página 404 y botón flotante de WhatsApp en todas las páginas.
- Se adapta al celular.
- Los productos, precios, stock, promos, banners, premios y datos del local (WhatsApp, dirección, horarios, envíos, cuotas y puntos) salen de una planilla: se cambian sin tocar código.

## La planilla

La página lee todo de una planilla con estas pestañas. Mientras no esté conectada la planilla de Google, usa el archivo `datos/productos.xlsx` de esta carpeta. La pestaña **Cómo usar** explica qué va en cada columna, y **Listas** tiene las opciones de las listas desplegables.

| Pestaña | Qué tiene |
| --- | --- |
| **Productos** | Un producto por fila: nombre, marca, animal, categoría, precio, stock, promo y foto. |
| **Datos del local** | Nombre del local, si se puede comprar en la página, WhatsApp, teléfono, email, dirección, horarios, redes, envío gratis, cuotas sin interés y reglas de puntos. Una fila por dato: se completa la columna Valor. |
| **Banners** | Los banners grandes del inicio: título, texto, botón, a dónde lleva y foto (elegida de una lista). |
| **Premios** | Los premios de la tienda de puntos: nombre, descripción, puntos e ícono. |

Solo **Productos** es obligatoria. Si falta otra pestaña, o no tiene nada para publicar, la página usa los datos de ejemplo para esa parte.

- **Cambiar un precio o el stock**: lo cambiás en la planilla. Con el archivo de esta carpeta se ve al guardar y recargar la página; con la planilla de Google, en unos minutos.
- **Stock**: es opcional. Vacío, el producto se muestra disponible, sin decir cuántas unidades hay; con 0 aparece **Sin stock**, y con 5 o menos, "¡Últimas unidades!".
- **Animal**: Perro, Gato, Perro y gato (el producto aparece en las dos secciones, por ejemplo las camas y colchonetas) u Otras mascotas (aves, conejos, roedores y granja).
- **Productos sin precio**: quedan con **No** en **Publicar**. Cuando les pongas el precio, cambialo a **Sí**.
- **Poner un producto en promoción**: completá **Precio anterior** con el precio de antes (más alto). La página calcula el descuento y lo muestra en Promociones. Para sacar la promo, borralo.
- **Ocultar un producto, banner o premio sin borrarlo**: poné **No** en **Publicar**.
- **Email y Facebook del local**: mientras estén vacíos (o digan **No**) en Datos del local, la página no los muestra, y los formularios de Contacto y del botón de arrepentimiento van solo por WhatsApp. Al completarlos, aparecen solos.
- **Prender las compras en la página**: ver [Compras en la página](#compras-en-la-página).
- **Fotos de productos**: van en `public/productos` con el código como nombre (por ejemplo `PER-0001.webp`); si tienen otro nombre, escribilo en la columna **Foto**. Si no hay foto, aparece "Foto próximamente". Las que terminan en `.ilustrativa.webp` muestran algo parecido, no ese producto, y la página lo aclara. Para cambiarlas por fotos del local, ver [Fotos de productos](#fotos-de-productos).
- **Textos de los banners**: se publican tal cual. Si un banner nombra un precio, un descuento o una fecha, hay que cambiarlo (o ponerle No en Publicar) cuando termine la promo.
- **Nada de costos ni proveedores**: la planilla publicada en Google la puede ver cualquiera que tenga el enlace. Las columnas que la página no conoce no aparecen en la tienda, pero sí en la planilla publicada.

Si una fila tiene un problema, por ejemplo una categoría que no existe o un precio vacío, esa fila no se publica (o ese dato se reemplaza por el de ejemplo) y el resto sí. En la terminal donde corre `npm run dev`, o en los registros del hosting, aparece un resumen con cada problema, su pestaña y su número de fila:

```
Planilla (datos/productos.xlsx, guardada 12/12/2026, 21:02:15): 552 productos publicados, 71 ocultos, 0 sin foto · 3 banners · 6 premios · 1 aviso.
Planilla: Banners, fila 5 (Llegó Dogui a precio de fábrica): no tengo la foto "Perro y gato". Elegí una de la lista: Promos, Gatos, Puntos, Perros, Local, Otras mascotas.
```

## Compras en la página

Se cambia en la pestaña **Datos del local**, en el dato **Compras en la página**:

- **No** (como está ahora): la página es un catálogo. No hay carrito, Mi cuenta ni tienda de puntos, y los productos tienen el botón **Consultar** por WhatsApp. Si alguien entra por un enlace viejo al carrito, a la cuenta o a los puntos, ve un aviso de "Próximamente" con el botón de WhatsApp. Los banners que llevan a Puntos o a Mi cuenta no se muestran.
- **Sí**: vuelven el carrito (con el pedido por WhatsApp), Mi cuenta, la tienda de puntos y sus banners, tal como en la demo.

Si la planilla no tiene ese dato, la página queda como catálogo. Ojo: con **Sí**, las cuentas y los puntos siguen siendo de demostración (quedan guardados en el navegador de cada cliente), y esas páginas lo avisan con un texto que hay que sacar cuando sean de verdad. Para vender de verdad faltan las cuentas reales y el pago online (ver [Próximos pasos](#próximos-pasos)).

## Fotos de productos

Todos los productos publicados tienen foto (cargadas el 12/12/2026). Hay de dos tipos:

- **De la marca** (`PER-0001.webp`): el envase, sacado del sitio de la marca o de quien la distribuye. A veces es el de otro tamaño de la misma línea, y la ficha del producto lo aclara. Esas fotos son de las marcas: conviene confirmar con cada distribuidora que el local las puede usar, o pedirle su material para comercios.
- **Ilustrativas** (`PER-0372.ilustrativa.webp`): una foto libre de algo parecido, para lo que no tiene foto oficial (correas, camas, ropa, semillas y algunos alimentos). La página les pone el cartel **Foto ilustrativa**. También van así los antiparasitarios cuando la marca solo publica la caja de otro peso: la foto va recortada, sin el peso ni la dosis, para que nadie se confunda.

Las ilustrativas conviene cambiarlas por fotos del producto que vende el local. Con guardar la nueva con el código (`PER-0372.webp`) alcanza: le gana a la ilustrativa y el cartel se va solo.

Para que las fotos nuevas se vean iguales y prolijas (sin fondo, con buena luz y del mismo tamaño), se pasan por el **recortador**, un programa que quedó instalado en esta compu, aparte de la página (`PetParadise-herramientas`, en tu carpeta de usuario).

1. **Conseguí la foto.** Lo mejor es la foto oficial del producto: pedísela a la distribuidora o a la marca. Si no hay, sacala con la caja de luz: el producto entero, de frente, sin que lo tape nada (tampoco la mano), sobre el fondo liso y con un poco de espacio alrededor. Si en la foto aparecen otras cosas, recortala antes con cualquier programa de fotos.
2. **Guardala** en la carpeta `fotos-originales` (dentro de `web`; si no existe, creala) con el código del producto como nombre, por ejemplo `PER-0001.jpg`. Esa carpeta no se sube a la página: conviene tener una copia de las originales en otro lado, por ejemplo en Google Drive.
3. **Pasala por el recortador.** En una terminal abierta en la carpeta `web`, corré:

   ```
   & "$HOME\PetParadise-herramientas\recorte-de-fotos\venv\Scripts\python.exe" scripts\recortar_fotos.py
   ```

   Procesa las fotos nuevas y las que cambiaron (para rehacer todas, agregá `--todas`). Tarda unos segundos por foto.
4. **Revisalas** en `fotos-originales\_antes-y-despues.jpg`, que muestra cada foto antes y después. Si a alguna le falta un pedazo (pasa cuando el paquete no entra entero en la foto), sacá otra; o, para usarla entera, sin sacarle el fondo y solo con la luz corregida, volvé a correr el comando agregando al final `--sin-recorte PER-0001` (varios códigos, separados por comas). Esa elección queda anotada hasta que cambies la foto.
5. **Listo.** Las fotos quedan en `public/productos` como `PER-0001.webp` y la página las encuentra solas por el código (la columna **Foto** puede quedar vacía). Se suben a la página con el resto de los cambios. Si reemplazaste una foto por otra con el mismo nombre, quien ya había visto la anterior puede tardar hasta una hora en ver la nueva.

Si hay que instalar el recortador en otra compu (hace falta [Python](https://www.python.org/downloads/) 3.10 o más nuevo):

```
python -m venv "$HOME\PetParadise-herramientas\recorte-de-fotos\venv"
& "$HOME\PetParadise-herramientas\recorte-de-fotos\venv\Scripts\python.exe" -m pip install onnxruntime numpy pillow
```

Y bajá el modelo [isnet-general-use.onnx](https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx) (unos 170 MB) a la carpeta `PetParadise-herramientas\recorte-de-fotos\modelos`. No lo pongas dentro de `web`: es muy grande para GitHub.

## Conectar la planilla de Google

Con la tienda online, la planilla se edita en Google y la página la lee sola. Se configura una sola vez:

1. Subí `datos/productos.xlsx` a Google Drive, abrilo y guardalo como planilla de Google (**Archivo → Guardar como Hojas de cálculo de Google**). Tiene que quedar con todas las pestañas y sus nombres tal cual (Productos, Datos del local, Banners, Premios).
2. Compartila (para editar) solo con quienes la van a cambiar.
3. **Archivo → Compartir → Publicar en la Web**: elegí **Documento completo**, publicá y copiá el enlace. Si publicás una sola pestaña, la página solo ve esa.
4. Poné ese enlace en la variable `PLANILLA_GOOGLE_URL`:
   - En el hosting: en las variables de entorno del proyecto. Después hay que volver a publicar la página.
   - Para probar en la compu: creá en esta carpeta el archivo `.env.local` con la línea `PLANILLA_GOOGLE_URL=<el enlace>` y volvé a prender `npm run dev`.
5. Listo. Los cambios aparecen en la página en unos minutos: Google tarda hasta 5 en actualizar lo publicado, y la página mira la planilla en cada visita, como mucho una vez por minuto. El primero que entra después de un cambio puede ver lo anterior unos segundos, hasta que la página se corrige sola. Los que siguen ya ven lo nuevo.

Para volver a usar el archivo de esta carpeta, borrá la variable (o el `.env.local`) y volvé a prender `npm run dev`: si no, Next no se da cuenta.

Si algo falla:

- Si Google no responde o la planilla queda rota (por ejemplo, sin la fila de títulos o sin ningún producto), la página sigue mostrando la última versión que pudo leer, y en los registros aparece qué pasó. Cuando se arregla, vuelve sola y avisa: "Planilla de Google: se volvió a leer bien."
- Esa última versión sigue estando aunque el servidor se reinicie. Solo empieza de cero al volver a publicar el sitio, así que conviene publicar cuando la planilla está bien: si no se puede leer, la publicación falla y queda en línea la anterior.

## Dónde se cambia cada cosa

| Qué | Dónde |
| --- | --- |
| Productos: nombre, precio, stock, promos y fotos | Planilla, pestaña Productos (fotos en `public/productos`) |
| Cómo quedan las fotos de productos (tamaño, margen, luz y sombra) | `scripts/recortar_fotos.py` |
| Si se puede comprar en la página (carrito, cuentas y puntos) | Planilla, pestaña Datos del local (Compras en la página) |
| Nombre del local, WhatsApp, email, teléfono, dirección, horarios, redes, envío gratis, cuotas y reglas de puntos | Planilla, pestaña Datos del local |
| Medios de pago (pie de página, inicio y fichas) | `src/config/store.ts` (`payments`) |
| Logo del local (PNG sin fondo; va en el encabezado, el menú del celular y el pie) | `src/assets/logo.png`: se reemplaza por otro con el mismo nombre y el ancho se ajusta solo |
| Banners del inicio | Planilla, pestaña Banners |
| Premios de la tienda de puntos | Planilla, pestaña Premios |
| Datos de respaldo, los que se usan si la planilla no trae ese dato (los de contacto ya son los del local) | `src/config/store.ts`, `src/data/banners.ts` y `src/data/rewards.ts` |
| Franja "Versión de prueba" (apagada) y año del pie de página | `src/config/store.ts` (`demoMode` y `copyrightYear`) |
| Fotos que se pueden elegir para los banners | `src/data/banners.ts` (y la hoja Listas) |
| Secciones por mascota (Perros, Gatos, Otras mascotas) | `src/lib/species.ts` |
| Categorías | `src/data/categories.ts` |
| Marcas | `src/data/brands.ts` |
| Fotos de animales | `src/data/images.ts` |
| Colores y tipografías | `src/app/globals.css` |

Una marca nueva hay que sumarla en `src/data/brands.ts` (y en la hoja Listas). Hasta entonces, sus productos se publican sin marca. La página muestra solo las marcas que tienen productos publicados (en el menú Marcas, las 12 con más productos; en el inicio, las 9).

## Qué es de ejemplo y hay que reemplazar

- Los datos de contacto ya son los del local: WhatsApp, teléfono, dirección, horarios, Instagram y logo. Faltan el email y el Facebook, que no se muestran hasta completarlos (pestaña Datos del local).
- Banners, premios y reglas de puntos. Los productos y los precios ya son los del Excel del local; los que no tienen precio quedaron sin publicar.
- Envíos: faltan la zona, la compra mínima y el costo. Mientras tanto, la página dice que se consultan por WhatsApp. El envío gratis y las cuotas sin interés están en **No** hasta que el local los confirme (pestaña Datos del local).
- Las fotos que dicen "Foto ilustrativa": cambiarlas por fotos de lo que vende el local. Las de las marcas, confirmarlas con las distribuidoras.
- Las cuentas no tienen contraseña y todo queda guardado en el navegador de quien prueba: el local no las ve.
- Los pedidos no se guardan en la página: llegan al WhatsApp del local.
- El texto del botón de arrepentimiento conviene revisarlo con el contador o el abogado del local.

## Próximos pasos

1. Completar los datos que faltan del local: el email y el Facebook, para que aparezcan en la página, y la zona, la compra mínima y el costo de los envíos.
2. Completar los productos que no tienen precio (en la planilla, con Publicar No).
3. Dominio y hosting a nombre del local.
4. Cuentas de verdad (email y contraseña, o Google) y pago online con Mercado Pago, con la cuenta a nombre del local. Los clientes, los puntos y los pedidos se guardan en una base de datos privada, nunca en la planilla publicada.
5. Panel privado para el local: los pedidos con los datos de entrega y si están pagados, y los clientes con sus puntos.

## Créditos de las fotos

- Animales, banners y fotos ilustrativas de productos: [Unsplash](https://unsplash.com) (licencia Unsplash).
- Alpiste y mijo: Steve Hurst, USDA-NRCS PLANTS Database (dominio público), de [Wikimedia Commons](https://commons.wikimedia.org). El fondo está cambiado.
- Envases de productos: fotos oficiales de cada marca o de quien la distribuye. Las marcas, los envases y esas fotos son de sus dueños.
- Recortador: modelo ISNet `isnet-general-use` (licencia Apache 2.0, del proyecto [rembg](https://github.com/danielgatis/rembg)) con [ONNX Runtime](https://onnxruntime.ai) (licencia MIT).

## Para quien programe

Next.js 16 (App Router con Cache Components), React 19, TypeScript y Tailwind CSS 4.

- `npm run build`: compila la versión de producción.
- `npm run lint`: revisa el código.

Cómo se lee la planilla:

- `src/lib/planilla-source.ts` decide de dónde sale: de la planilla de Google si está `PLANILLA_GOOGLE_URL`, o de `datos/productos.xlsx`. La lectura del archivo queda en caché (`"use cache"`) con la fecha de modificación como parte de la clave: si se guarda la planilla, se vuelve a leer. La última lectura buena de la de Google se guarda con `unstable_cache`, que en Vercel es la misma para todos los servidores y no se pierde cuando se reinician. Next.js tiene que correr desde esta carpeta (`process.cwd()`), porque las rutas se arman desde ahí.
- Las páginas quedan guardadas ya armadas, y se arman de nuevo cuando cambia la planilla de Google (si no cambia, una vez por día). Cada una lleva la versión de la planilla con la que se armó, en la etiqueta `<meta name="planilla">` y en una marca (`versionTag`). En cada visita, `src/components/layout/KeepUpToDate.tsx` le pregunta la versión de ahora a `src/app/api/planilla/route.ts`. Si es otra, esa ruta vence todas las páginas que tienen la marca vieja, y el componente trae de nuevo la que se está viendo, sin recargarla. Con `datos/productos.xlsx` no hace falta: las páginas no llevan versión ni preguntan nada.
- `src/lib/google-sheets.ts` convierte el enlace que pega el local (el de "Publicar en la Web" o el de compartir) en el de descarga en `.xlsx`.
- `src/lib/planilla-workbook.ts` reparte las pestañas entre `planilla.ts` (productos), `planilla-local.ts` (datos del local), `planilla-banners.ts` y `planilla-premios.ts`. Ninguno lee archivos, así que sirven igual para el Excel de esta carpeta o la planilla de Google. Aceptan varios títulos de columna para cada dato (por ejemplo "Precio", "Precio de venta" o "PVP"), y montos escritos como `38.900` o `$ 38.900,50`.
- `src/lib/catalog.ts` es lo único que usa el resto de la página para pedir los datos: `getProducts()`, `getStore()`, `getBanners()` y `getRewards()`, desde los componentes del servidor. Los componentes del cliente leen los datos del local con `useStore()`, de `src/components/layout/StoreProvider.tsx`, que se carga en `src/app/layout.tsx`.
- `src/app/producto/[slug]/page.tsx` usa `ensureStatic = "navigation"`: la primera visita a un producto agregado después de publicar el sitio espera a que se arme su página, en vez de recibir un "Producto no encontrado" hecho con los datos viejos. Y cuando un producto de verdad no está, ese aviso se guarda 5 minutos como mucho, por si se publica después. Las marcas y las categorías no lo necesitan: son listas fijas del código y se arman todas al compilar.
- `store.onlineShop` (de "Compras en la página") prende el carrito, la cuenta y los puntos. Con `false`, el encabezado, los menús, el pie, el inicio, las tarjetas y la ficha no los muestran; `/carrito`, `/cuenta` y `/puntos` muestran `ShopComingSoon`, y `planilla-workbook.ts` saca los banners que llevan ahí (`isShopLink`, en `src/lib/shop.ts`).
- `src/config/store.ts`, `src/data/banners.ts` y `src/data/rewards.ts` tienen los datos de respaldo, que se usan cuando la planilla no trae ese dato. Los de contacto de `store.ts` ya son los del local, salvo el email y el Facebook, que están en `null` y no se muestran. Los banners y los premios siguen siendo de ejemplo.
- `src/components/product/ProductPhoto.tsx` muestra las `.webp` de `public/productos` tal cual, sin el optimizador de imágenes: son cientos, y el plan gratis de Vercel incluye 5.000 transformaciones por mes (al pasarse, las fotos nuevas no se ven). Por eso tienen que estar ya livianas: las cargadas miden hasta 800 px y pesan 36 KB en promedio. Las `.jpg` y `.png` sí pasan por el optimizador. `next.config.ts` hace que el navegador las guarde una hora.
- `scripts/recortar_fotos.py` (Python, aparte de Next): saca el fondo con ISNet por ONNX Runtime, corrige el balance de blancos, el contraste y la luz, saca el color del fondo de los bordes y arma un `.webp` de 900 × 900 con transparencia, el producto al 84 % y una sombra suave. Anota lo que ya procesó en `fotos-originales/.procesadas.json` (tamaño y fecha del archivo, y si va entera).
