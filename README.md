# nexodistrito-wiki

Ejecuta `npm ci` y `npm run dev` para desarrollo en `http://localhost:3003`. Ejecuta `npm run build` para producción. El contenido inicial se edita en `app/records.ts`.

En desarrollo, `/identity/*` se reenvía al backend local de Arcade Nexus en `localhost:3000`. La cuenta y las preferencias de privacidad se integran mediante el script compartido de Home y Neon Auth existente; no se crea otra autenticación. Para probar autenticación real, configura `DATABASE_URL`, `NEON_AUTH_URL` y `APP_ORIGIN` con servicios de desarrollo en `../core-defense/backend/.env`; no uses credenciales de producción. Las pruebas E2E de cuenta y consentimiento registran respuestas sintéticas y no prueban Neon.

Configura anime.nexodistrito.lat y manga.nexodistrito.lat en un mismo proyecto de Vercel. La portada se selecciona por host.

Pendientes: administración editorial y monetización. La base de identidad existente es Neon Auth mediante Arcade Nexus; no hay una integración Supabase en esta app.

## API versionada del catálogo Anime

La aplicación expone una API de solo lectura en la edición `anime.nexodistrito.lat`:

| Operación | Ruta |
| --- | --- |
| Catálogo paginado | `GET /api/v1/anime/catalog?page=1&limit=12&genre=Fantasía` |
| Búsqueda paginada | `GET /api/v1/anime/search?q=Frieren&page=1&limit=12` |
| Ficha | `GET /api/v1/anime/:id` |

Cada obra usa su `slug` editorial como `id` estable y devuelve `title`, `coverUrl`, `synopsis`, `genres` y `detailUrl`. Las colecciones incluyen `source: "editorial"` y datos de paginación. `limit` admite de 1 a 50; `q` requiere de 2 a 100 caracteres. Los errores usan `{ "error": { "code": "...", "message": "..." } }`. Las respuestas de catálogo y ficha permiten caché pública breve y varían por host; la edición Manga recibe `404`. La API no habilita CORS para otros orígenes.

Por ahora el origen es el catálogo editorial local. No depende de Anime1V ni solicita contenido remoto. La estructura permite cambiar el adaptador manteniendo las URLs y el contrato; la integración externa queda pendiente de servicio funcional y derechos de uso comprobables.

## Capítulos propios y enlaces comerciales

`app/records.ts` vincula la ficha de **Frecuencia Cero** con el formato de cada edición. `app/chapters.ts` contiene el texto y las descripciones accesibles. Los archivos de `public/frecuencia-cero/` incluyen las cuatro viñetas, el corto MP4 y los subtítulos WebVTT. El corto es un relato ilustrado con movimiento de cámara y audio ambiental. Para una obra de terceros, publica archivos o usa un reproductor integrado únicamente cuando el titular autorice ese uso. Los registros editoriales existentes enlazan a las fuentes oficiales.

Las comisiones de afiliación se atribuyen mediante enlaces autorizados del programa. Para merchandising de anime y manga, consulta [CDJapan](https://www.cdjapan.co.jp/aff/) y [Amazon Associates](https://affiliate-program.amazon.com/). Para juegos de PC, consulta [Humble](https://promo.humblebundle.com/affiliates). Comprueba el país, el medio de pago y el producto admisible antes de activar cada programa. Un enlace afiliado debe identificarse junto a la recomendación y llevar `rel="sponsored"`.

**Todavía voy a llegar** se publica como novela ligera ilustrada. El texto de los once capítulos está en `app/la-bajada.json` y las ilustraciones de Notion, convertidas a WebP, están en `public/la-bajada/`. Cada capítulo tiene URL y metadatos propios en la edición Manga.

Para atribuir ventas, define `CDJAPAN_AFFILIATE_URL` en el proyecto de Vercel con el enlace HTTPS oficial generado por CDJapan. Sin esa variable, el sitio muestra un enlace editorial al catálogo de libros de CDJapan.

## Script común de NexoDistrito

El sitio sirve `nexo-common-27433e28647e.js` desde su propio dominio. La fuente canónica es `backend/portal/nexo-common.js` de `ysacc/core-defense`, en el commit `0ccbffc`. Para actualizar, copia el archivo, usa los primeros 12 caracteres de su SHA-256 en el nombre y actualiza `app/layout.tsx`.
