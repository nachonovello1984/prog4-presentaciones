# Programación IV · Presentaciones

Presentaciones HTML de la materia Programación IV (FCAD - UNER), publicadas como sitio estático
para incrustarlas en el campus (Moodle) con un `iframe`.

## Estructura

```
index.html                         índice general (todas las semanas)
assets/                            estilos y logos del índice general
semana-NN/                         versión con actividades (la que se publica por defecto)
├── index.html                     índice de la semana
├── assets/                        css, js e imágenes compartidas de la semana
└── <presentacion>/index.html      cada presentación (con su carpeta img/)
sin-actividades/semana-NN/         misma estructura, versión sin actividades
scripts/sincronizar.py             regenera todo desde la carpeta de clases
```

Los nombres de las carpetas están en minúsculas, sin espacios ni tildes
(por ejemplo `SD 02 - Modelos` → `sd-02-modelos`), para que las URLs queden limpias.

## Actualizar después de regenerar las presentaciones

```
python scripts/sincronizar.py
```

Por defecto lee `C:/Archivos Versionados/Facultad/Programación IV/Clases`; se puede pasar
otra ruta como argumento. Toma `HTML con actividades` y `HTML` de cada carpeta `Semana NN ...`,
no copia los archivos fuente (`.odp`, `.pdf`) y vuelve a armar `index.html`.
Después: `git add -A`, `git commit` y `git push`.

## Publicación (GitHub Pages)

En el repositorio de GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
rama `main`, carpeta `/ (root)`. El sitio queda en `https://<usuario>.github.io/prog4-presentaciones/`.

Para usar un dominio propio: escribirlo en **Settings → Pages → Custom domain** (GitHub crea el archivo
`CNAME`) y en el DNS del dominio agregar un registro `CNAME` que apunte a `<usuario>.github.io`.

## Incrustar en Moodle

En el editor de Moodle, cambiar a la vista de código HTML y pegar:

```html
<div style="position:relative; width:100%; aspect-ratio:16/9;">
  <iframe src="https://<usuario>.github.io/prog4-presentaciones/semana-10/sd-02-modelos/"
          style="position:absolute; inset:0; width:100%; height:100%; border:0;"
          allowfullscreen loading="lazy"></iframe>
</div>
```

Agregando `#N` al final de la URL se abre directamente la diapositiva N.
Teclas: flechas / espacio para avanzar, F pantalla completa, I índice.

## Licencia

Las presentaciones se distribuyen bajo la licencia
[Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es).
El texto legal completo está en [`LICENSE`](LICENSE).
Las imágenes y materiales de terceros incluidos mantienen la licencia de sus autores.
