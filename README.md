# nexodistrito-wiki

Ejecuta `npm ci` y `npm run dev` para desarrollo. Ejecuta `npm run build` para producción. El contenido inicial se edita en `app/records.ts`.

Configura anime.nexodistrito.lat y manga.nexodistrito.lat en un mismo proyecto de Vercel. La portada se selecciona por host.

Pendientes de esta primera entrega: Supabase, administración editorial y monetización.

## Capítulos propios y enlaces comerciales

`app/records.ts` vincula la ficha de **Frecuencia Cero** con el formato de cada edición. `app/chapters.ts` contiene el texto y las descripciones accesibles. Los archivos de `public/frecuencia-cero/` incluyen las cuatro viñetas, el corto MP4 y los subtítulos WebVTT. El corto es un relato ilustrado con movimiento de cámara y audio ambiental. Para una obra de terceros, publica archivos o usa un reproductor integrado únicamente cuando el titular autorice ese uso. Los registros editoriales existentes enlazan a las fuentes oficiales.

Las comisiones de afiliación se atribuyen mediante enlaces autorizados del programa. Para merchandising de anime y manga, consulta [CDJapan](https://www.cdjapan.co.jp/aff/) y [Amazon Associates](https://affiliate-program.amazon.com/). Para juegos de PC, consulta [Humble](https://promo.humblebundle.com/affiliates). Comprueba el país, el medio de pago y el producto admisible antes de activar cada programa. Un enlace afiliado debe identificarse junto a la recomendación y llevar `rel="sponsored"`.

**Todavía voy a llegar** se publica como novela ligera ilustrada. El texto de los once capítulos está en `app/la-bajada.json` y las ilustraciones de Notion, convertidas a WebP, están en `public/la-bajada/`. Cada capítulo tiene URL y metadatos propios en la edición Manga.

Para atribuir ventas, define `CDJAPAN_AFFILIATE_URL` en el proyecto de Vercel con el enlace HTTPS oficial generado por CDJapan. Sin esa variable, el sitio muestra un enlace editorial al catálogo de libros de CDJapan.
