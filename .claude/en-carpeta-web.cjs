// La vista previa arranca desde la carpeta PetParadise; Next.js tiene que correr desde web
// para encontrar la planilla de productos (datos/productos.xlsx).
// Los procesos auxiliares de Next.js (workers) heredan este archivo, pero ahí no se puede cambiar de carpeta.
const { isMainThread } = require("node:worker_threads");
if (isMainThread) process.chdir(require("node:path").join(__dirname, "..", "web"));
