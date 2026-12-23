<div align="center">

# RIBBI

Red de Iglesias Bíblicas Bautistas Interdependientes.

**Versión 2.0.1 — piloto**

[![HTML](https://img.shields.io/badge/HTML-0F172A?logo=html5&logoColor=E34F26)](https://developer.mozilla.org/es/docs/Web/HTML)
[![CSS](https://img.shields.io/badge/CSS-0F172A?logo=css&logoColor=1572B6)](https://developer.mozilla.org/es/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-0F172A?logo=javascript&logoColor=F7DF1E)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-0F172A?logo=bootstrap&logoColor=7952B3)](https://getbootstrap.com/docs/5.3/)

</div>

Sitio y app instalable (PWA) de una red de iglesias que se fortalece mediante la
colaboración. Incluye Inicio, Conexión (la Red), Iglesias y Eventos, más ajustes
de aspecto e idioma. Está dirigido a personas y familias que buscan una iglesia y a
pastores y líderes que quieren conocer la Red: 28 fichas de iglesias y fichas de
misioneros con mapa, información de CIMA, fechas y cuentas regresivas de EJES y
ESCAPE, y contacto por WhatsApp. Los detalles de EJES y ESCAPE aún no están publicados.

Los textos están en español, con traducción al inglés desde Ajustes.
Construido con HTML, CSS y JavaScript clásico, Bootstrap local e iconos SVG propios.
No requiere compilación ni instalación de paquetes.

## Desarrollo local

Desde la carpeta del proyecto, con Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre [http://127.0.0.1:8000](http://127.0.0.1:8000). El service worker necesita
HTTP local o HTTPS; con `file://` el sitio se ve, pero sin modo offline.

## Verificar y empaquetar

Con Node.js 18 o posterior (solo para desarrollo):

```sh
node tools/verify.mjs                       # comprobaciones, sin escribir archivos
node tools/verify.mjs --write-precache      # tras cambiar recursos del sitio
sh tools/package.sh /ruta/absoluta/ribbi.tar.gz
```

El verificador revisa referencias, terceros, precaché, chrome repetido entre
páginas, cobertura de la traducción y datos de iglesias. Consulta
[desarrollo](docs/development.md).

## Orientarse

| Ruta | Contenido |
| --- | --- |
| `index.html`, `pages/` | Inicio y páginas públicas |
| `app/` | Splash, página sin conexión y ajustes |
| `assets/css/`, `assets/js/` | Estilos y comportamiento por núcleo, componente y página |
| `assets/data/` | Iglesias y misioneros (JSON) |
| `assets/images/`, `assets/icons/` | Fotografías, iconos de la app e iconos de la interfaz (`ui.svg`) |
| `sw.js`, `service-worker/`, `manifest.webmanifest` | PWA |
| `vendor/` | Bibliotecas y fuentes locales con sus licencias |
| `source-assets/` | Fotos originales para edición (no se publican ni se suben a Git: respáldalas aparte) |
| `docs/` | Documentación técnica (en inglés) |

Empieza por el [índice de documentación](docs/README.md). No añadas secretos a la
configuración del frontend. OneSignal y Google Analytics ya tienen sus identificadores; falta probarlos
en la dirección de producción.
