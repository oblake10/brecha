# BRECHA

Web de minijuegos de hackeo (`index.html`) y modo **El Golpe** (`golpe.html`).

## Compilar la web

```
python3 build.py
```

Genera `dist/index.html`, `dist/golpe.html` y `dist/config.js` (cada página lleva dentro sus estilos y scripts).

## Publicar en Cloudflare Pages

- Build command: `python3 build.py`
- Build output directory: `dist`

## Personajes del estilo nuevo

Las capas salen de las hojas de Gemini (fondo verde) en `art/`:

```
cd art
python3 extract.py   # recorta capas a art/sprites/
python3 pack.py      # empaqueta en src/chara2_data.js
```

Requiere `numpy`, `opencv-python` y `Pillow`. `src/chara2_data.js` ya va generado, así que para compilar la web no hace falta.

- `art/base.png`: maniquí base (plantilla_capas)
- `art/faces/`: expresiones
- `art/extras/`: vello facial, marcas, cicatrices y maquillaje (`mk_<tipo>_<expresión>.png`)
- `art/hair/`: peinados (`<estilo>.png`)

## Ejecutable de escritorio

En `exe/` (Go): copia `dist/*` a `exe/site/` y compila con `go build`.

## Base de datos

`supabase.sql` crea las tablas para el ranking y las cuentas (opcional; se configura en `config.js`).
