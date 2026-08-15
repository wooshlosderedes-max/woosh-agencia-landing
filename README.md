# Woosh! Agencia — Landing

Landing pública de Woosh! Agencia (Oberá, Misiones). Next.js 16 (App Router) + TypeScript.

## Correr localmente

```bash
npm install
npm run dev
```

Abrí http://localhost:3000

## Antes de publicar — 3 cosas para completar

1. **Número de WhatsApp real** en `src/app/page.tsx`, constante `WHATSAPP_NUMBER` (línea ~4). Hoy tiene un placeholder.
2. **Dominio real**: cuando esté online (aunque sea en `*.vercel.app`), reemplazar `SITE_URL` en `src/app/layout.tsx`, `src/app/sitemap.ts` y `src/app/robots.ts` por la URL real.
3. **Logo real**: hoy el header usa "WOOSH!" como texto — cuando esté el isotipo, reemplazar en `src/app/page.tsx`. El JSON-LD también referencia `/logo.png`, que no existe todavía — subir el archivo a `public/logo.png` o sacar esa línea del `layout.tsx` mientras tanto.

## Deploy en Vercel (recomendado — es lo ya definido para este proyecto)

1. Subir esta carpeta a un repo de GitHub (nuevo repo, ej. `woosh-agencia-landing`).
2. Entrar a [vercel.com](https://vercel.com), "Add New Project", conectar el repo. Vercel detecta Next.js solo, no hace falta configurar nada.
3. Deploy. Vercel te da una URL tipo `woosh-agencia.vercel.app` (o similar, según disponibilidad).
4. Actualizar `SITE_URL` en el código (paso 2 de arriba) con esa URL real y volver a deployar (con el repo conectado, cada push a `main` deploya solo).

## Cómo hacer que aparezca en Google — paso a paso

El código ya tiene la parte técnica lista (metadata, `sitemap.xml`, `robots.txt`, datos estructurados). Lo que falta es manual, fuera del código:

### 1. Google Search Console (gratis, 10 minutos)
1. Entrar a [search.google.com/search-console](https://search.google.com/search-console)
2. Agregar propiedad → tipo "Prefijo de URL" → pegar la URL de Vercel (o el dominio, cuando exista)
3. Verificar propiedad (Google da un método, el más fácil con Vercel es "Registro de dominio" o subir un archivo HTML a `public/`)
4. Una vez verificado: ir a "Sitemaps" en el menú y enviar `sitemap.xml` (la URL completa: `https://tu-dominio.vercel.app/sitemap.xml`)
5. Desde acá también se puede pedir indexación manual de la home ("Inspección de URLs" → pegar la URL → "Solicitar indexación") para acelerar el primer rastreo, en vez de esperar a que Google la encuentre sola.

### 2. Google Business Profile (más importante que la web para búsquedas locales)
Para "agencia de marketing en Oberá" esto pesa muchísimo, quizás más que la web:
1. [business.google.com](https://business.google.com) → crear perfil de negocio
2. Categoría: "Agencia de marketing" / "Agencia de publicidad"
3. Dirección de Oberá, Misiones (si no atienden público en un local físico, se puede configurar como "área de servicio" en vez de dirección visible)
4. Cargar fotos reales, horario, teléfono, y el link a la landing una vez que esté online
5. Google manda una verificación (postal o telefónica, depende) — sin verificar no aparece en Maps/búsquedas locales

### 3. Meta description e imagen para cuando se comparte el link
Ya está resuelto en el código: título, descripción y una imagen (`public/og-image.png`, generada como placeholder con la paleta de marca) para que se vea bien al compartir en WhatsApp/Instagram/etc. Reemplazar `og-image.png` por una pieza de diseño real cuando esté lista (medida ideal: 1200×630px).

### 4. Dominio propio (opcional, no bloqueante)
El proyecto puede indexar y funcionar perfectamente en `*.vercel.app` — Google no penaliza por eso. Cuando compren el dominio propio: comprarlo, conectarlo en Vercel (Settings → Domains) y actualizar `SITE_URL` en el código. Conviene hacerlo temprano igual, porque las señales de SEO que se acumulen en la URL final valen más con el tiempo que empezar de cero después.

## Qué falta (para las próximas sesiones)
- [ ] Contenido real del Portfolio (hoy la landing no linkea a portfolio público — se suma cuando se construya ese módulo)
- [ ] Reemplazar el placeholder de texto "WOOSH!" por el isotipo real
- [ ] Analytics: conectar Google Analytics 4 o Vercel Analytics para medir visitas (relevante también para el módulo de Reportes del portal más adelante)
