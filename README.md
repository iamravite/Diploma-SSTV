# Diploma SSTV (`diploma-sstv`)

Sistema **de código abierto y distribución libre** creado por **CL8RAV** para automatizar la recepción de imágenes SSTV y la emisión de diplomas en PDF mediante **Google Apps Script**, **Google Sheets**, **Google Slides**, **Google Drive** y **Gmail**, sin necesidad de servidores ni bases de datos externas.

## Descarga rápida (Releases)

En cada actualización del repositorio se genera automáticamente un archivo comprimido listo para usar en la sección **[Releases](https://github.com/iamravite/diploma-sstv/releases)**:

- Descarga **`diploma-sstv-kit.zip`**, que incluye:
  1. `Code.gs` — Lógica del servidor en Google Apps Script.
  2. `index.html` — Formulario web responsivo con conversión automática a WebP y CAPTCHA.
  3. `INSTRUCCIONES_IMPLEMENTACION.txt` — Guía detallada paso a paso desde cero (incluye explicación básica de Google Apps Script).
  4. `snippet-iframe.html` — Bloque HTML listo para incrustar el formulario `/exec` dentro de cualquier web externa (HTML, WordPress, Elementor, Wix, Blogger o Google Sites).

También puedes inspeccionar los 4 archivos directamente en la carpeta [`kit-distribucion/`](./kit-distribucion).

## Marcadores para la plantilla de Google Slides

Crea una presentación de 1 diapositiva en Google Slides con tu propio diseño e inserta cualquiera de estas 6 etiquetas exactas:

| Marcador | Dato insertado | Ejemplo |
| :--- | :--- | :--- |
| `{{NOMBRE}}` | Nombre y apellidos del participante | `CARLOS MENDOZA RUIZ` |
| `{{INDICATIVO}}` | Indicativo o `SWL` | `EA4ABC` |
| `{{GRID}}` | Grid Locator de 6 caracteres | `IN80DJ` |
| `{{EVENTO}}` | Evento seleccionado en el formulario | `EVENTO ISS 2026` |
| `{{NUMERO}}` | Consecutivo anual automático | `2026-001` |
| `{{FECHA}}` | Fecha de emisión (`dd/MM/yyyy`) | `09/12/2026` |

## Configurador web local (opcional)

Si deseas personalizar colores, nombre del club, textos de ejemplo o ancho del `<iframe>` antes de generar el `.zip`:

```bash
npm install
npm run dev
```

Para generar los archivos estáticos del kit por consola:

```bash
npx tsx scripts/build-release.ts
```

## Licencia

Distribuido bajo licencia **MIT** — libre uso, modificación y distribución para radio clubes y eventos de radioafición.
