# Guias.ai

Web estática trilingüe (ES, CA, EN) con el diseño de la V2.

- `src/data.js` · precios, 15 guías, 8 servicios y rutas. Se edita aquí una sola vez.
- `src/content/es.js`, `ca.js`, `en.js` · textos de cada idioma.
- `assets/` · CSS (la V2 sin cambios en `v2.css`, ampliaciones en `site.css`), JavaScript, fuentes e imágenes.
- `node build.js` genera `dist/` (para subir al servidor) y `dist-local/` (para abrir con doble clic en `index.html`).

Archivos completos: 17 páginas × 3 idiomas = 51 páginas, 404, sitemap.xml, robots.txt y .htaccess.
Fuentes Inter y Manrope con licencia SIL Open Font License 1.1.
