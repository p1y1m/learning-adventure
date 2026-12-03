# Learning Adventure

Aplicación educativa local-first para practicar contenidos seleccionados de 3° básico en Chile. Está diseñada para que aprender se sienta tranquilo, breve y positivo: no hay vidas, puntajes negativos, cronómetros visibles ni pantallas de derrota.

## Funcionalidad

- Onboarding opcional con nombre o apodo, guardado exclusivamente en `localStorage`.
- Inicio con exactamente tres módulos: Matemáticas, Inglés y Tecnología.
- Matemáticas: tablas del 1 al 10, mezcla de tablas, sesiones aleatorias de cinco preguntas, historial reciente, pistas específicas y diez laboratorios manipulables de emparejamiento, arreglos, agrupación, patrones, división, fracciones, perímetro, gráficos y dinero.
- Inglés: sopas de letras táctiles y comprensión de historias originales breves.
- Tecnología: 48 laboratorios correspondientes a TE03 OA 01–07 y enriquecimiento, con diseño por colocación, planificación, secuencias, ensamblaje, pruebas de resistencia, evaluación visual, edición, clasificación segura, robótica, condiciones y verificación de IA.
- Enriquecimiento: robótica, programación por bloques e introducción a patrones de IA.
- Estrellas, resumen para acompañantes, adaptación determinista y registro de ayuda sin etiquetas negativas.
- Editor de diapositivas y procesador de textos con guardado local.
- Exportación, importación y eliminación confirmada de datos locales.
- Efectos de celebración opcionales y música ambiental muy silenciosa mediante Web Audio; controles independientes y música apagada por defecto.
- Confirmación positiva reutilizable, accesible y visible durante 2,2 segundos para respuestas objetivamente correctas en los tres módulos.
- Escritura en español de Chile sin subrayados distractores en los editores creativos; el contenido didáctico en inglés conserva `lang="en"`.
- Diseño responsive, navegación por teclado y preferencia de movimiento reducido.

## Privacidad

La aplicación no tiene backend, cuentas, analítica, publicidad, rastreo ni solicitudes a servicios externos. El nombre, el progreso, las preferencias de audio, el historial matemático y las creaciones permanecen en el navegador. `localStorage` depende del dispositivo, navegador y origen web; no sincroniza datos entre equipos. Un respaldo JSON puede incluir el nombre preferido y el progreso, por lo que debe guardarse con cuidado.

## Desarrollo local

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev
```

Vite mostrará la dirección local. Para validar el proyecto:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run privacy:audit
npx playwright install chromium webkit
npm run test:e2e
```

## GitHub Pages

El proyecto usa `base: '/learning-adventure/'` en Vite y una navegación interna sin rutas dependientes del servidor. El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) valida, compila y publica `dist`.

1. Crear un repositorio llamado `learning-adventure` en GitHub y subir esta rama.
2. En **Settings → Pages → Build and deployment**, seleccionar **GitHub Actions**.
3. Hacer push a `main` o ejecutar manualmente **Deploy Learning Adventure to Pages** desde la pestaña Actions.
4. Esperar que la acción termine correctamente. La URL tendrá la forma `https://<usuario>.github.io/learning-adventure/`.

No se afirma que el sitio esté publicado hasta que esa acción se ejecute en el repositorio real.

## Base curricular

Las actividades son originales y se mapearon a fuentes oficiales del Ministerio de Educación de Chile. Ver [CURRICULUM.md](CURRICULUM.md). Las simulaciones de TE03 OA 03 practican decisiones y procesos digitales, pero no reemplazan completamente la experiencia de construcción física guiada.

## Arquitectura

- React + TypeScript + Vite.
- CSS moderno, sin fuentes ni recursos remotos.
- Estado versionado en `localStorage` con recuperación ante datos inválidos.
- Generador de práctica inyectable y comprobable que evita los hechos de la sesión anterior y puede recuperar hechos difíciles más antiguos.
- Audio original generado localmente con osciladores y envolventes breves de Web Audio, sin archivos ni servicios remotos.
- Auditoría repetible del código y los recursos compilados para impedir nombres personales heredados y solicitudes de red desde la aplicación.
- Vitest + React Testing Library para pruebas unitarias e integración.
- Playwright para recorridos Chromium y WebKit móvil.

