# Mis Compras (PWA)

App web móvil para llevar el conteo de compras. Funciona 100% offline (PWA + Service Worker) y guarda los datos en **localStorage** del dispositivo.

## Funciones
- Agregar productos con **nombre**, **cantidad** y **precio unitario** (ARS).
- Ver **subtotal** por producto y **total** general.
- **Editar** / **eliminar** ítems.
- **Exportar** a JSON (backup) e **importar** desde JSON para migrar datos entre dispositivos.
- **Instalar** como app en Android (Add to Home Screen).
- Bootstrap 5.3 para UI, cacheado por Service Worker en el primer uso.

## Correr localmente
1. Descomprimir el ZIP.
2. Servir la carpeta con un servidor estático (los Service Workers no funcionan con file://). Ejemplos:
   - Python 3: `python -m http.server 8080`
   - Node: `npx serve .`
3. Abrir `http://localhost:8080` en el celular/computadora.
4. La primera vez requiere conexión para cachear los archivos. Luego funciona sin datos.

## Instalar en Android
1. Abrí la URL en Chrome (o navegador compatible).
2. Tocá el botón **Instalar** de la app o el menú ⋮ → **Agregar a la pantalla principal**.
3. Listo: se comporta como una app nativa, offline.

## GitHub Pages (hosting gratis)
1. Creá un repo nuevo, por ejemplo `mis-compras`.
2. Subí todos los archivos a la raíz del repo (incluyendo `index.html`, `sw.js`, `manifest.webmanifest`, carpeta `icons/` y demás).
3. En **Settings → Pages** elegí **Deploy from a branch**, **Branch: main** y **/ (root)**. Guardar.
4. Esperá a que publique y abrí la URL que te da GitHub Pages (algo como `https://tuusuario.github.io/mis-compras/`).

> Tip: si usás una **subcarpeta** (por ej. `docs/`), recordá mover *todos* los archivos ahí y publicar esa carpeta en Pages.

## Portabilidad de datos
- Usá **Exportar** para descargar un `mis-compras-backup.json` desde el dispositivo A.
- En el dispositivo B, abrí la app → **Importar** y seleccioná ese archivo.
- Alternativa rápida: **Compartir** (usa `navigator.share` cuando está disponible) o copia al portapapeles.

## Notas técnicas
- El SW usa estrategia **cache-first con fallback a red** y precachea app shell + Bootstrap (CDN).
- Los números aceptan coma o punto como separador decimal y muestran moneda con `Intl.NumberFormat('es-AR', 'ARS')`.
- Los datos **no** salen del dispositivo (no hay backend).
