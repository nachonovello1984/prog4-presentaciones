"""Copia las presentaciones HTML de cada semana a este repositorio con rutas limpias
y regenera el índice general (index.html).

Uso (desde la raíz del repo):
    python scripts/sincronizar.py ["C:/ruta/a/Clases"]

Por cada carpeta "Semana NN ..." de la carpeta de origen:
  - "HTML con actividades"  ->  semana-NN/
  - "HTML"                  ->  sin-actividades/semana-NN/
Las carpetas de cada presentación se renombran a minúsculas sin espacios ni tildes
(p. ej. "SD 02 - Modelos" -> "sd-02-modelos"), y se reescriben los enlaces del índice
de la semana. Los archivos fuente (.odp, .pdf, .pptx, etc.) no se copian.
"""
import html
import re
import shutil
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
    "C:/Archivos Versionados/Facultad/Programación IV/Clases")
VERSIONES = [("HTML con actividades", RAIZ), ("HTML", RAIZ / "sin-actividades")]
IGNORAR = shutil.ignore_patterns("LEEME.md", "*.odp", "*.pdf", "*.pptx", "Thumbs.db", "desktop.ini")


def slug(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", texto.lower()).strip("-")


def semanas():
    for carpeta in sorted(ORIGEN.glob("Semana *")):
        m = re.match(r"Semana\s+(\d+)\s*(?:-\s*(.*))?$", carpeta.name)
        if m and (carpeta / "HTML").is_dir():
            yield int(m.group(1)), (m.group(2) or "").strip(), carpeta


def copiar_semana(num, carpeta, version, destino_base):
    origen = carpeta / version
    if not origen.is_dir():
        return []
    destino = destino_base / f"semana-{num:02d}"
    if destino.exists():
        shutil.rmtree(destino)
    destino.mkdir(parents=True)
    shutil.copytree(origen / "assets", destino / "assets", ignore=IGNORAR)
    indice = (origen / "index.html").read_text(encoding="utf-8")
    presentaciones = []
    for m in re.finditer(
            r'<a href="([^"/]+)/index\.html"><span class="codigo">([^<]*)</span>\s*([^<]*)</a>'
            r'\s*<small>([^<]*)</small>', indice):
        nombre, codigo, titulo, detalle = m.groups()
        nombre = html.unescape(nombre)
        nuevo = slug(nombre)
        shutil.copytree(origen / nombre, destino / nuevo, ignore=IGNORAR)
        presentaciones.append({"slug": nuevo, "codigo": codigo.strip(),
                               "titulo": titulo.strip(), "detalle": detalle.strip()})
        indice = indice.replace(f'href="{m.group(1)}/index.html"', f'href="{nuevo}/"')
    volver = "../index.html" if destino_base == RAIZ else "../../index.html"
    indice = indice.replace(
        "</header>",
        f'</header>\n  <p><a class="volver" href="{volver}">&larr; Todas las semanas</a></p>', 1)
    (destino / "index.html").write_text(indice, encoding="utf-8", newline="\n")
    return presentaciones


def generar_indice(datos):
    bloques = []
    for num, titulo, pres in datos:
        cab = f"Semana {num:02d}" + (f" · {html.escape(titulo)}" if titulo else "")
        items = "\n".join(
            f'        <li><a href="semana-{num:02d}/{p["slug"]}/"><span class="codigo">{p["codigo"]}</span> '
            f'{p["titulo"]}</a> <small>{p["detalle"]} · '
            f'<a class="alt" href="sin-actividades/semana-{num:02d}/{p["slug"]}/">sin actividades</a></small></li>'
            for p in pres)
        bloques.append(f'''    <section>
      <h2><a href="semana-{num:02d}/">{cab}</a></h2>
      <ul>
{items}
      </ul>
    </section>''')
    contenido = "\n".join(bloques)
    pagina = f'''<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Programación IV - Presentaciones</title>
  <link rel="stylesheet" href="assets/css/presentacion.css">
  <style>
    body.indice h2 {{ font-family: var(--fuente-titulos); font-size: 20px; margin: 36px 0 0; }}
    body.indice h2 a {{ border: 0; padding: 0; color: inherit; text-decoration: none; display: inline; }}
    body.indice ul {{ margin-top: 12px; }}
    body.indice small a.alt {{ display: inline; border: 0; padding: 0; color: inherit; text-decoration: underline; font-size: inherit; }}
    body.indice footer.licencia {{ margin-top: 48px; font-size: 13px; color: var(--pie-texto); }}
    body.indice footer.licencia a {{ display: inline; border: 0; padding: 0; color: inherit; text-decoration: underline; font-size: inherit; }}
  </style>
</head>
<body class="indice">
  <header>
    <img src="assets/img/logo-prog4.png" alt="Programación IV">
    <h1>Programación IV · Presentaciones</h1>
  </header>
  <nav>
{contenido}
  </nav>
  <footer class="licencia">
    <a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es">CC BY-NC-SA 4.0</a> ·
    Este material se distribuye bajo la licencia Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional.
  </footer>
</body>
</html>
'''
    (RAIZ / "index.html").write_text(pagina, encoding="utf-8", newline="\n")


def main():
    datos = []
    for num, titulo, carpeta in semanas():
        pres = []
        for version, base in VERSIONES:
            r = copiar_semana(num, carpeta, version, base)
            pres = pres or r
        datos.append((num, titulo, pres))
        print(f"Semana {num:02d}: {len(pres)} presentaciones")
    # assets del índice general: los de la última semana
    ultima = datos[-1][0]
    if (RAIZ / "assets").exists():
        shutil.rmtree(RAIZ / "assets")
    shutil.copytree(RAIZ / f"semana-{ultima:02d}" / "assets", RAIZ / "assets")
    generar_indice(datos)
    print("Indice general regenerado.")


if __name__ == "__main__":
    main()
