# 🎵 Weeksound (Frontend Interactivo)

**Weeksound** es una aplicación web 100% frontend para **reconocer música** y **recomendar canciones y videos musicales** combinando el **día de la semana** con tu **estado de ánimo actual**. No requiere servidor backend ni base de datos local: toda la persistencia (cuentas locales, sesión, encuestas, favoritos e historial de ánimo) funciona directamente en el navegador mediante `localStorage` y APIs nativas web.

## 🚀 Características Principales

- **Recomendaciones inteligentes por día y ánimo**: Combina los 7 géneros diarios con 5 estados de ánimo (`feliz`, `triste`, `pensativo`, `energético`, `confundido`).
- **Reproductor musical funcional**:
  - Carga pistas reales con vistas previas de audio mediante la API pública de iTunes Search (CORS habilitado, sin clave API).
  - Incluye **respaldo offline con sintetizador Web Audio API** que genera melodías ambientales adaptadas al ritmo y escala de cada estado de ánimo.
  - Lista de reproducción interactiva, reproducción aleatoria y barra visualizadora.
- **Reconocedor musical y detector de ánimo (3 modos)**:
  1. **Por título, artista o fragmento de letra**: Busca e identifica canciones al instante, infiere su género/ánimo y permite reproducirlas y sincronizar recomendaciones.
  2. **Por micrófono (`Web Audio API` + `SpeechRecognition`)**: Analiza en tiempo real la energía acústica y brillo espectral en un `<canvas>` durante 5 segundos para detectar el estado de ánimo y transcribir voz/letra cuando el navegador lo soporta.
  3. **Por archivo de audio local**: Decodifica archivos `.mp3`, `.wav`, `.ogg` o `.m4a` en el cliente, calcula su perfil energético, sugiere el estado de ánimo y los reproduce al instante.
- **Videos recomendados verificados**: Catálogo completo de 35 videos musicales en YouTube (7 géneros × 5 estados de ánimo) con enlace directo externo.
- **Síntesis de voz (`SpeechSynthesis`)**: Lee en voz alta la recomendación personalizada en español.
- **Persistencia en el cliente (`localStorage`)**:
  - Registro e inicio de sesión local (con cuenta demo `demo@weeksound.com` / `demo123` y **Modo Invitado**).
  - Guardado de favoritos (`❤️`) e historial reciente de estados de ánimo (`🕒`).

## 🛠️ Tecnologías Utilizadas

- **HTML5, CSS3 y JavaScript Vanilla** (scripts clásicos compatibles con servidor estático y apertura local).
- **Web Audio API** (análisis acústico en tiempo real y sintetizador ambiental offline).
- **Web Speech API** (`SpeechSynthesis` para lectura por voz y `SpeechRecognition` para captura de voz/letra).
- **LocalStorage** para cuentas locales, encuestas, favoritos e historial.
- **iTunes Search API** (búsqueda y previews musicales sin servidor intermediario).

## 📁 Estructura del Proyecto

```text
aplicación web de recomendación musical/
├── index.html                  # Redirección automática hacia frontend/index.html
├── render.yaml                 # Blueprint de Render para Static Site (activo 24/7)
├── .gitignore                  # Archivos locales ignorados al subir al repositorio
├── README.md                   # Documentación del proyecto y guía de despliegue
└── frontend/                   # Carpeta publicada en Render (staticPublishPath)
    ├── index.html              # Inicio, acceso como invitado e inicio de sesión
    ├── register.html           # Registro de cuentas locales
    ├── encuesta.html           # Encuesta de edad, formato y estado de ánimo
    ├── reproductor.html        # Reproductor, reconocedor musical, videos, favoritos e historial
    ├── 404.html                # Página personalizada de error 404 para Render Static Site
    ├── scripts/
    │   ├── storage.js          # Gestión de estado y persistencia en localStorage
    │   ├── index.js            # Lógica de inicio de sesión y modo invitado
    │   ├── register.js         # Validación y registro local de usuarios
    │   ├── encuesta.js         # Lógica de encuesta y selección rápida de ánimo
    │   └── reproductor.js      # Reproductor, reconocedor, sintetizador Web Audio y videos
    └── static/
        ├── css/                # Hojas de estilo por vista
        └── images/             # Íconos y recursos SVG
```

## ▶️ Cómo Ejecutar Localmente

No necesitas instalar dependencias ni configurar bases de datos:

1. **Opción 1 — Apertura directa**: Abre `index.html` o `frontend/index.html` en tu navegador moderno preferido.
2. **Opción 2 — Servidor estático local (recomendado para usar micrófono y permisos multimedia)**:
   - Con VS Code **Live Server** sobre la carpeta raíz del proyecto, o
   - Con Python:
     ```bash
     python -m http.server 8080
     ```
     y abre `http://localhost:8080` en el navegador.

## ☁️ Despliegue en Render (Activo 24/7)

Para que **Weeksound** permanezca activo de forma continua **24/7 sin suspenderse**, debe desplegarse en [Render](https://render.com/) como **Static Site** (`runtime: static`) y **no** como *Web Service* (los *Web Services* gratuitos se suspenden tras 15 minutos de inactividad, mientras que los **Static Sites** se sirven desde el CDN global de Render de forma permanente y gratuita, con HTTPS habilitado para el micrófono y las APIs del navegador).

### Paso previo: Subir el proyecto a GitHub o GitLab

Desde la carpeta `aplicación web de recomendación musical` (recomendado que esta carpeta sea la raíz del repositorio):

```bash
git init
git add .
git commit -m "Weeksound frontend listo para Render"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/weeksound.git
git push -u origin main
```

### Método 1 — Blueprint automático (`render.yaml`, recomendado)

1. Inicia sesión en [Render Dashboard](https://dashboard.render.com/).
2. Haz clic en **New +** → **Blueprint**.
3. Conecta tu repositorio de GitHub/GitLab.
4. Render detectará automáticamente el archivo `render.yaml` en la raíz, creará el **Static Site** `weeksound` publicando `./frontend`, aplicará las cabeceras HTTPS (`Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`) y configurará las rutas limpias y `404.html`.

### Método 2 — Configuración manual (*Static Site*)

Si creas el servicio manualmente desde **New +** → **Static Site**:

- **Root Directory**: déjalo vacío si la raíz del repositorio es `aplicación web de recomendación musical` (o escribe `aplicación web de recomendación musical` si subiste la carpeta padre `Actividad Docente 5`).
- **Build Command**: déjalo completamente vacío (no usa `npm`, Node ni compilación).
- **Publish Directory**: `frontend`

## 🎵 Géneros por Día de la Semana

- **Domingo**: Acústica
- **Lunes**: Electrónica
- **Martes**: Rock
- **Miércoles**: Pop
- **Jueves**: Reggaeton
- **Viernes**: Baladas
- **Sábado**: Vallenato
