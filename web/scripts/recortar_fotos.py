"""Deja las fotos de productos listas para la página: sin fondo, con la luz pareja y todas iguales.

Para cada foto: saca el fondo (con el modelo isnet-general-use), corrige un poco el balance de
blancos, el contraste y la luz, y la pone en un cuadrado de 900 x 900 con el producto centrado,
el mismo margen en todas y una sombra suave abajo. Se guarda como .webp con fondo transparente.

Las originales van en la carpeta web/fotos-originales, con el código del producto como nombre (por
ejemplo PER-0001.jpg). La foto lista se llama igual (PER-0001.webp) y queda en public/productos, donde
la página la encuentra sola. Cada vez que se corre procesa las fotos nuevas y las que cambiaron, y arma
_antes-y-despues.jpg en la carpeta de las originales para revisarlas. Los archivos que empiezan con _
no se procesan.

Uso, desde la carpeta web (ver "Fotos de productos" en el README):
    <python del recortador> scripts/recortar_fotos.py [carpeta con las originales]

Opciones:
    --sin-recorte CÓDIGOS  para esas fotos (separadas por comas) no saca el fondo: deja la foto entera,
                           con la luz corregida y las esquinas redondeadas. Sirve cuando el recorte sale
                           mal, por ejemplo si el paquete no entra entero en la foto. Queda anotado: las
                           próximas veces las deja así, hasta que cambies la foto.
    --todas                vuelve a procesar también las que ya estaban hechas
    --salida CARPETA       dónde guardar las fotos listas (por defecto public/productos)
    --modelo ARCHIVO       el modelo de recorte (por defecto el de la carpeta PetParadise-herramientas)
    --comparar ARCHIVO     dónde guardar la imagen con el antes y el después
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

WEB = Path(__file__).resolve().parent.parent
MODELO = Path.home() / "PetParadise-herramientas" / "recorte-de-fotos" / "modelos" / "isnet-general-use.onnx"
EXTENSIONES = {".jpg", ".jpeg", ".png", ".webp"}
LADO = 900  # Tamaño de la foto final, en píxeles. La página la muestra tal cual, así que tiene que ser liviana.
MAXIMO = 2000  # Las originales más grandes se achican a este tamaño antes de procesarlas.
OCUPA = 0.84  # Cuánto del cuadrado ocupa el producto, por su lado más largo.
CELDA = 300  # Tamaño de cada foto en la imagen de antes y después.
REGISTRO = ".procesadas.json"  # En la carpeta de las originales: qué fotos ya se hicieron y cómo.
LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)


# ---------- Recorte ----------
def mascara(sesion, foto: Image.Image) -> np.ndarray:
    """Qué parte de la foto es producto: 1 producto, 0 fondo, en el tamaño de la foto."""
    entrada = foto.resize((1024, 1024), Image.Resampling.LANCZOS)
    # Mismo ajuste que el modelo original (DIS): valores de 0 a 1, menos 0,5.
    datos = np.asarray(entrada, dtype=np.float32) / 255.0 - 0.5
    datos = datos.transpose(2, 0, 1)[None]
    salida = sesion.run(None, {sesion.get_inputs()[0].name: datos})[0][0, 0]
    salida = (salida - salida.min()) / max(float(salida.max() - salida.min()), 1e-6)
    chica = Image.fromarray((salida * 255).astype(np.uint8), "L")
    return np.asarray(chica.resize(foto.size, Image.Resampling.BILINEAR), dtype=np.float32) / 255.0


def partes(binaria: np.ndarray) -> tuple[np.ndarray, list[int]]:
    """Separa las manchas sueltas de una máscara (sin bibliotecas extra): etiqueta y tamaño de cada una."""
    alto, ancho = binaria.shape
    etiquetas = np.zeros(binaria.shape, dtype=np.int32)
    tamanos = [0]
    for inicio_y, inicio_x in zip(*np.nonzero(binaria)):
        if etiquetas[inicio_y, inicio_x]:
            continue
        numero = len(tamanos)
        etiquetas[inicio_y, inicio_x] = numero
        cola = deque([(inicio_y, inicio_x)])
        tamano = 0
        while cola:
            y, x = cola.popleft()
            tamano += 1
            for vy, vx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= vy < alto and 0 <= vx < ancho and binaria[vy, vx] and not etiquetas[vy, vx]:
                    etiquetas[vy, vx] = numero
                    cola.append((vy, vx))
        tamanos.append(tamano)
    return etiquetas, tamanos


def limpiar(alfa: np.ndarray) -> np.ndarray:
    """Borra manchitas sueltas que no son el producto y deja los bordes más definidos."""
    alto, ancho = alfa.shape
    escala = 400 / max(alto, ancho)
    chica = Image.fromarray((alfa * 255).astype(np.uint8), "L").resize(
        (max(1, round(ancho * escala)), max(1, round(alto * escala))), Image.Resampling.BILINEAR
    )
    etiquetas, tamanos = partes(np.asarray(chica) > 127)
    if len(tamanos) > 1:
        mayor = max(tamanos)
        en_el_borde = set(np.unique(np.concatenate([etiquetas[0], etiquetas[-1], etiquetas[:, 0], etiquetas[:, -1]])))
        # Se quedan las partes grandes (un producto puede tener varias, como un pack). Las que tocan el
        # borde de la foto tienen que ser más grandes: suelen ser cosas que la foto deja cortadas.
        sirven = [
            numero
            for numero, tamano in enumerate(tamanos)
            if numero and tamano >= (0.6 if numero in en_el_borde else 0.15) * mayor
        ]
        zona = Image.fromarray((np.isin(etiquetas, sirven) * 255).astype(np.uint8), "L")
        zona = zona.filter(ImageFilter.MaxFilter(5)).resize((ancho, alto), Image.Resampling.BILINEAR)
        alfa = alfa * (np.asarray(zona, dtype=np.float32) / 255.0)
    return np.clip((alfa - 0.12) / 0.76, 0.0, 1.0)


def sin_recorte(foto: Image.Image) -> np.ndarray:
    """La foto entera como producto, con las esquinas redondeadas."""
    alfa = Image.new("L", foto.size, 0)
    radio = round(min(foto.size) * 0.035)
    ImageDraw.Draw(alfa).rounded_rectangle((0, 0, foto.width - 1, foto.height - 1), radio, fill=255)
    return np.asarray(alfa, dtype=np.float32) / 255.0


# ---------- Luz ----------
def mejorar_luz(rgb: np.ndarray, alfa: np.ndarray) -> np.ndarray:
    """Balance de blancos, contraste y luz, medidos solo sobre el producto. Cambios suaves y con tope."""
    producto = alfa > 0.9
    if producto.sum() < 500:
        return rgb
    pixeles = rgb[producto]

    # Balance de blancos: las partes blancas o grises del envase tienen que quedar neutras.
    maximo, minimo = pixeles.max(1), pixeles.min(1)
    saturacion = (maximo - minimo) / np.maximum(maximo, 1e-6)
    luz = pixeles @ LUMA
    neutros = (saturacion < 0.12) & (luz > 0.45) & (luz < 0.97)
    if neutros.sum() > 0.02 * len(pixeles):
        promedio = pixeles[neutros].mean(0)
        rgb = rgb * np.clip(promedio.mean() / promedio, 0.92, 1.08)

    # Contraste: lo más oscuro del producto, casi negro; lo más claro, casi blanco (sin exagerar).
    luz = np.clip(rgb[producto], 0, 1) @ LUMA
    oscuro, claro = np.percentile(luz, [0.5, 99.5])
    estirar = float(np.clip(0.94 / max(claro - oscuro, 1e-3), 1.0, 1.35))
    rgb = (rgb - oscuro) * estirar + 0.03

    # Luz: si el producto quedó oscuro, se aclaran los tonos medios.
    medio = float(np.median(np.clip(rgb[producto], 1e-3, 1) @ LUMA))
    if medio < 0.5:
        rgb = np.clip(rgb, 0, 1) ** float(np.clip(math.log(0.5) / math.log(medio), 0.75, 1.0))

    # Un poco más de color, para compensar lo que lava la luz del celular.
    rgb = np.clip(rgb, 0, 1)
    gris = (rgb @ LUMA)[..., None]
    return np.clip(gris + (rgb - gris) * 1.06, 0, 1)


def quitar_halo(rgb: np.ndarray, alfa: np.ndarray) -> np.ndarray:
    """En el borde del producto el color se mezcla con el del fondo y queda una línea oscura o de color.
    Lo acerca al color del producto de al lado, más cuanto más transparente es el borde."""
    solido = alfa > 0.95
    if not solido.any():
        return rgb
    radio = max(2, round(max(alfa.shape) * 0.004))
    peso = Image.fromarray((solido * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(radio))
    color = Image.fromarray((rgb * solido[..., None] * 255 + 0.5).astype(np.uint8), "RGB")
    color = color.filter(ImageFilter.GaussianBlur(radio))
    peso = np.asarray(peso, dtype=np.float32) / 255.0
    vecino = np.asarray(color, dtype=np.float32) / 255.0 / np.maximum(peso, 1e-3)[..., None]
    mezcla = np.where((peso > 0.1) & ~solido, 1.0 - alfa, 0.0)[..., None]
    return np.clip(rgb * (1.0 - mezcla) + vecino * mezcla, 0.0, 1.0)


# ---------- Armado ----------
def armar(foto: Image.Image, alfa: np.ndarray) -> Image.Image:
    """El producto recortado, centrado en un cuadrado transparente, con una sombra suave."""
    rgb = quitar_halo(mejorar_luz(np.asarray(foto, dtype=np.float32) / 255.0, alfa), alfa)
    transparencia = Image.fromarray((alfa * 255 + 0.5).astype(np.uint8), "L")
    caja = transparencia.point(lambda v: 255 if v > 10 else 0).getbbox()
    if caja is None:
        raise ValueError("no encontré ningún producto en la foto")
    escala = OCUPA * LADO / max(caja[2] - caja[0], caja[3] - caja[1])
    tamano = (max(1, round((caja[2] - caja[0]) * escala)), max(1, round((caja[3] - caja[1]) * escala)))
    color = Image.fromarray((rgb * 255 + 0.5).astype(np.uint8), "RGB").crop(caja).resize(tamano, Image.Resampling.LANCZOS)
    recorte = color.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
    recorte.putalpha(transparencia.crop(caja).resize(tamano, Image.Resampling.LANCZOS))
    x = (LADO - recorte.width) // 2
    y = (LADO - recorte.height) // 2 - round(LADO * 0.012)

    # Sombra: la silueta del producto, un poco más abajo, difuminada y muy clara.
    sombra = Image.new("L", (LADO, LADO), 0)
    sombra.paste(recorte.getchannel("A"), (x, y + round(LADO * 0.018)))
    sombra = sombra.filter(ImageFilter.GaussianBlur(LADO * 0.016)).point(lambda v: round(v * 0.20))
    lienzo = Image.new("RGBA", (LADO, LADO), (38, 38, 38, 0))
    lienzo.putalpha(sombra)
    capa = Image.new("RGBA", (LADO, LADO), (0, 0, 0, 0))
    capa.paste(recorte, (x, y))
    return Image.alpha_composite(lienzo, capa)


# ---------- Comparación ----------
def comparar(pares: list[tuple[str, Image.Image, Image.Image]], destino: Path) -> None:
    """Una imagen con el antes (izquierda) y el después (derecha, sobre blanco) de cada foto."""
    celda, columnas = CELDA, 4
    filas = math.ceil(len(pares) / columnas)
    hoja = Image.new("RGB", (columnas * (2 * celda + 30), filas * (celda + 40)), (236, 236, 236))
    dibujo = ImageDraw.Draw(hoja)
    for indice, (codigo, antes, despues) in enumerate(pares):
        fila, columna = divmod(indice, columnas)
        x0, y0 = columna * (2 * celda + 30) + 10, fila * (celda + 40) + 28
        dibujo.text((x0, y0 - 20), codigo, fill=(40, 40, 40))
        hoja.paste(antes, (x0 + (celda - antes.width) // 2, y0 + (celda - antes.height) // 2))
        fondo = Image.new("RGBA", (celda, celda), (255, 255, 255, 255))
        fondo.alpha_composite(despues)
        hoja.paste(fondo.convert("RGB"), (x0 + celda + 10, y0))
    hoja.save(destino, quality=88)


def cargar_modelo(archivo: Path):
    import onnxruntime  # Se importa acá para que --help ande sin el recortador instalado.

    return onnxruntime.InferenceSession(str(archivo), providers=["CPUExecutionProvider"])


def main() -> int:
    argumentos = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    argumentos.add_argument(
        "carpeta", nargs="?", default=WEB / "fotos-originales", type=Path, help="por defecto, web/fotos-originales"
    )
    argumentos.add_argument("--sin-recorte", default="", help="códigos separados por comas")
    argumentos.add_argument("--todas", action="store_true")
    argumentos.add_argument("--salida", default=WEB / "public" / "productos", type=Path)
    argumentos.add_argument("--modelo", default=Path(os.environ.get("RECORTE_MODELO", MODELO)), type=Path)
    argumentos.add_argument("--comparar", type=Path)
    opciones = argumentos.parse_args()

    if not opciones.modelo.exists():
        print(f"No encuentro el modelo de recorte en {opciones.modelo}.")
        return 1
    if not opciones.carpeta.is_dir():
        print(
            f"No encuentro la carpeta {opciones.carpeta}. Creala y guardá ahí las fotos originales, "
            "con el código del producto como nombre (por ejemplo PER-0001.jpg)."
        )
        return 1
    fotos = sorted(
        f for f in opciones.carpeta.glob("*") if f.suffix.lower() in EXTENSIONES and not f.name.startswith("_")
    )
    if not fotos:
        print(f"No hay fotos (.jpg, .png o .webp) en {opciones.carpeta}.")
        return 1

    archivo_registro = opciones.carpeta / REGISTRO
    try:
        registro = json.loads(archivo_registro.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        registro = {}
    pedidas_enteras = {codigo.strip().lower() for codigo in opciones.sin_recorte.split(",") if codigo.strip()}
    opciones.salida.mkdir(parents=True, exist_ok=True)
    sesion = None
    pares, hechas, salteadas, errores = [], 0, 0, 0
    for original in fotos:
        destino = opciones.salida / f"{original.stem}.webp"
        datos = original.stat()
        huella = [datos.st_size, round(datos.st_mtime)]
        anterior = registro.get(original.name, {})
        sin_cambios = anterior.get("archivo") == huella and destino.exists()
        # Entera (sin sacarle el fondo): si se pide ahora, o si se pidió antes y la foto es la misma.
        entera = original.stem.lower() in pedidas_enteras or (sin_cambios and anterior.get("entera", False))
        if sin_cambios and not opciones.todas and entera == anterior.get("entera", False):
            salteadas += 1
            continue
        try:
            foto = ImageOps.exif_transpose(Image.open(original)).convert("RGB")
            foto.thumbnail((MAXIMO, MAXIMO), Image.Resampling.LANCZOS)
            if entera:
                alfa = sin_recorte(foto)
            else:
                if sesion is None:
                    sesion = cargar_modelo(opciones.modelo)
                alfa = limpiar(mascara(sesion, foto))
            lista = armar(foto, alfa)
            lista.save(destino, "WEBP", quality=82, method=6)
        except Exception as error:  # Una foto que falla no frena a las demás.
            print(f"  {original.name}: no se pudo ({error}).")
            errores += 1
            continue
        hechas += 1
        registro[original.name] = {"archivo": huella, "entera": entera}
        archivo_registro.write_text(json.dumps(registro, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"  {original.name} -> {destino.name} ({round(destino.stat().st_size / 1024)} KB){' (entera)' if entera else ''}")
        # La página busca primero .jpg, .jpeg y .png: si queda una vieja con el mismo código, usa esa.
        viejas = [f.name for f in opciones.salida.glob(f"{original.stem}.*") if f.suffix.lower() in {".jpg", ".jpeg", ".png"}]
        if viejas:
            print(f"    Ojo: también está {', '.join(viejas)}; la página usa esa. Borrala para que use la nueva.")
        pares.append(
            (original.stem, ImageOps.contain(foto, (CELDA, CELDA)), lista.resize((CELDA, CELDA), Image.Resampling.LANCZOS))
        )

    print(f"Listas: {hechas}. Ya estaban hechas: {salteadas}. Con problemas: {errores}.")
    if pares:
        hoja = opciones.comparar or opciones.carpeta / "_antes-y-despues.jpg"
        comparar(pares, hoja)
        print(f"Para revisarlas, abrí {hoja}")
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main())
