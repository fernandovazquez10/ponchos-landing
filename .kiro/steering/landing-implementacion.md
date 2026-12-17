# Implementación de la landing page

Documento de **avances de implementación** de la landing (qué se construyó y cómo).
Complementa a `despliegue-landing-chatbot.md`, que cubre las decisiones de teoría.

## Resumen

Landing single-page (sin navegación entre rutas) para Ponchos Tech, construida con
Next.js (App Router) + React + TypeScript + Tailwind CSS v4. Estética moderna y
minimalista, paleta blanco + azul tech. Imágenes todavía no incluidas: se dejaron
espacios (placeholders punteados) preparados.

## Stack y configuración

- **Next.js** en modo static export (`output: 'export'` en `next.config.ts`), coherente
  con la Decisión 1 (estático, sin server de Node).
- **Tailwind CSS v4** vía `@import "tailwindcss"` en `src/app/globals.css`.
  - La config JS (`tailwind.config.ts`) se conecta con `@config "../../tailwind.config.ts"`
    en el CSS; sin esa directiva, en v4 los tokens `brand-*` no se aplican.
  - Se corrigió el `content` de `tailwind.config.ts` para apuntar a `./src/**` (antes
    apuntaba a `./app`/`./components`, que no existen en este layout).
- **react-icons** para iconografía: `react-icons/lu` (Lucide) para UI y
  `react-icons/fa6` (Font Awesome 6) para logos de redes.
  - Requiere `npm install react-icons`.

### Paleta (tokens en `tailwind.config.ts`)

Azul tech añadido sobre los tokens de marca ya existentes (teal/navy/cream se conservan):

- `brand-blue` `#008CBB` — acento principal (CTAs, enlaces, detalles).
- `brand-blue-dark` `#006A8E` — hover de botones.
- `brand-blue-deep` `#004A63` — azul profundo, disponible pero sin uso actual.
- `brand-blue-soft` `#EBF7FB` — fondos suaves de sección.

Fuentes: `display` (Playfair Display) para títulos, `body` (DM Sans) para el resto.
Fondo base del sitio: blanco.

## Estructura de archivos

```
src/
├── app/
│   ├── layout.tsx        # Header + main + Footer; fuentes y metadata
│   ├── page.tsx          # Ensambla las secciones de la single-page
│   └── globals.css       # @import tailwind + @config + scroll-behavior smooth
├── components/
│   ├── layout/
│   │   ├── Header.tsx     # Navbar sticky, navegación por anclas
│   │   └── Footer.tsx     # 3 columnas, fondo azul profundo
│   ├── home/
│   │   ├── Hero.tsx
│   │   ├── About.tsx         # sección "Nosotros"
│   │   ├── Products.tsx      # CRM, Punto de venta, Sitio web, Desarrollo personalizado, Consultoría
│   │   ├── CaseStudies.tsx   # "Casos de éxito" (testimonios placeholder)
│   │   ├── Contact.tsx       # envuelve el formulario
│   │   └── ContactForm.tsx   # 'use client': formulario con validación propia
│   └── chat/
│       └── ChatWidget.tsx    # 'use client': FAB + panel de chat (maqueta)
```

## Secciones (orden en `page.tsx`)

1. **Hero** (`#inicio`) — titular, descripción, CTAs ("Contáctanos", "Ver productos")
   y placeholder de imagen.
2. **Nosotros** (`#nosotros`) — propuesta de valor y tres puntos; placeholder de imagen.
3. **Productos** (`#productos`) — 5 tarjetas en filas centradas (3 + 2): CRM, Punto de venta,
   Sitio web, Desarrollo personalizado, Consultoría. Cada tarjeta con su ícono.
4. **Casos de éxito** (`#casos-de-exito`) — 3 testimonios con texto y avatar placeholder.
5. **Contacto** (`#contacto`) — formulario de contacto.

## Detalles de implementación

### Navegación (single-page)

- El navbar y los CTAs del hero usan **anclas nativas** (`<a href="#seccion">`), no
  `next/link`. `next/link` intercepta la navegación y el salto a secciones de la misma
  página no se dispara de forma fiable en App Router.
- Scroll suave con `scroll-behavior: smooth` en `html` (globals.css).
- Cada sección tiene `scroll-mt-20` para que el header sticky no tape el título al saltar.
- El navbar no tiene CTA ni menú móvil todavía; en pantallas `md+` muestra los enlaces
  alineados a la derecha. Queda espacio para sumar contenido más adelante.

### Formulario de contacto (`ContactForm.tsx`)

- Client Component (estado controlado). Aislado de la sección `Contact.tsx` (Server
  Component) para mantener `'use client'` lo más abajo posible.
- **Validación propia en cliente**, sin la validación nativa del navegador (`noValidate`
  en el form). Campos inválidos o faltantes muestran borde rojo y mensaje en español
  debajo; el error se limpia al corregir el campo.
  - Obligatorios: nombre, correo (con formato), teléfono (válido para el país elegido),
    mensaje. Opcional: empresa.
- Accesibilidad: `aria-invalid` y `aria-describedby` enlazan cada input con su mensaje.
- **Envío**: manda el lead al CRM con un token de Turnstile. Contrato y
  pasos en `plan-formulario-contacto.md`.

### Footer (`Footer.tsx`)

- Grid de 3 columnas, cada una centrada sobre sí misma.
- Fondo `brand-blue`, igual que los botones y el chatbot.
- Columnas: (1) copyright, (2) "Síguenos en nuestras redes" + iconos (Instagram,
  LinkedIn, X, WhatsApp), (3) "Made with ❤️".
- Los `href` de redes son placeholders (`#`).

### Widget de chat (`ChatWidget.tsx`)

- **Oculto por ahora**: el componente se conserva, pero no se monta. Para mostrarlo, importar
  `ChatWidget` en `layout.tsx` y ponerlo después de `<Footer />`.
- Client Component. FAB fijo abajo a la derecha (`fixed bottom-6 right-6`, `z-50`) que
  abre/cierra un panel de chat.
- Panel con header de marca, mensaje de bienvenida de ejemplo y barra de entrada.
- **Maqueta visual**: input y botón de enviar deshabilitados; el form previene el submit.
  Base para integrar el chatbot (Fase 1 del steering: bot propio en web).
- Pensado para montarse en el layout y aparecer en toda la landing.

## Pendientes

- Conectar el chatbot (Bedrock/Anthropic + SSE + function calling).
- Imágenes reales en los placeholders (hero, nosotros, íconos de producto, avatares).
- URLs reales de redes sociales en el footer.
- Optimizar los SVG de logo en `public/` (`logo.svg` ~850 KB, `logo_footer.svg` ~560 KB).
- Eliminar carpetas vacías sobrantes: `src/app/servicios` y `src/app/nosotros`.
- Menú móvil en el navbar (hoy los enlaces solo se ven en `md+`).

## Comandos

```
npm install            # instala dependencias, incluida react-icons
npm run dev            # servidor de desarrollo
npm run lint           # ESLint
npm run build          # export estático (solo bajo indicación explícita)
```
