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

El catálogo editorial se sirve por defecto y sigue disponible cuando falla el proveedor. Para probar el adaptador de [FxxMorgan](https://github.com/FxxMorgan/anime1v-api), configura estas variables en el servidor:

- `ANIME_PROVIDER_URL` con el origen HTTPS de una instancia administrada.
- `ANIME_PROVIDER_API_KEY` con la clave de esa instancia. El adaptador usa el encabezado `X-API-Key`.

Al activarlo, el directorio agrega la primera página del proveedor AnimeFLV. La API de búsqueda consulta los resultados del proveedor y los combina con el catálogo editorial. La paginación se aplica al conjunto disponible en cada respuesta. Las colecciones que contienen metadatos externos informan `source: "mixed"`. Las fichas externas usan el prefijo `animeflv-` e informan `source: "animeflv"`. Los géneros se filtran sobre los campos recibidos del origen. Anime conserva el corto original y las fichas con enlaces oficiales.

La integración publica metadatos de catálogo. Los enlaces de reproducción y descarga que pueda devolver el proveedor quedan fuera de las respuestas de NexoDistrito. Confirma la disponibilidad regional y los permisos del proveedor antes de añadir una fuente de reproducción.

## Capítulos propios y enlaces comerciales

`app/records.ts` vincula la ficha de **Frecuencia Cero** con el formato de cada edición. `app/chapters.ts` contiene el texto y las descripciones accesibles. Los archivos de `public/frecuencia-cero/` incluyen las cuatro viñetas, el corto MP4 y los subtítulos WebVTT. El corto es un relato ilustrado con movimiento de cámara y audio ambiental. Para una obra de terceros, publica archivos o usa un reproductor integrado únicamente cuando el titular autorice ese uso. Los registros editoriales existentes enlazan a las fuentes oficiales.

Las comisiones de afiliación se atribuyen mediante enlaces autorizados del programa. Para merchandising de anime y manga, consulta [CDJapan](https://www.cdjapan.co.jp/aff/) y [Amazon Associates](https://affiliate-program.amazon.com/). Para juegos de PC, consulta [Humble](https://promo.humblebundle.com/affiliates). Comprueba el país, el medio de pago y el producto admisible antes de activar cada programa. Un enlace afiliado debe identificarse junto a la recomendación y llevar `rel="sponsored"`.

**Todavía voy a llegar** se publica como novela ligera ilustrada. El texto de los once capítulos está en `app/la-bajada.json` y las ilustraciones de Notion, convertidas a WebP, están en `public/la-bajada/`. Cada capítulo tiene URL y metadatos propios en la edición Manga.

Para atribuir ventas, define `CDJAPAN_AFFILIATE_URL` en el proyecto de Vercel con el enlace HTTPS oficial generado por CDJapan. Sin esa variable, el sitio muestra un enlace editorial al catálogo de libros de CDJapan.

## Importación de fichas desde AnimeFLV.at

Con Python 3, ejecuta `python3 scripts/import-animeflv-at.py --page 1 --limit 8`. El importador lee el directorio público y consulta únicamente fichas de series. Guarda título, género, descripción breve y URL de portada en `app/animeflv-at.json`. Los identificadores `animeflv-at-…` son estables. Repetir la importación actualiza la misma ficha y conserva el resto de la colección. Revisa el diff antes de publicar el JSON.

El directorio y la API leen ese archivo local en el siguiente build. Las fichas importadas indican `source: "animeflv-at"` en la API de detalle. Las portadas muestran la imagen del origen cuando está disponible. El importador guarda enlaces a las páginas públicas de episodios. Actualiza las fichas existentes con `python3 scripts/import-animeflv-at.py --refresh`. Los enlaces abren el reproductor del sitio de origen.

## Importación de fichas desde LectorTMO

Ejecuta `python3 scripts/import-lectortmo.py` para actualizar la selección inicial. Para agregar otras obras, indica sus identificadores de ficha. Por ejemplo, `python3 scripts/import-lectortmo.py --format Manhwa lector-omnisciente`. El importador guarda títulos, formato, géneros, sinopsis y portada en `app/lectortmo.json`. El archivo se incorpora únicamente a Manga y conserva la colección editorial. Revisa el diff antes de publicar el JSON.

Si una portada externa no carga, la ficha muestra una tarjeta con el título. La importación incluye enlaces a las páginas públicas de capítulos. La lectura se abre en el sitio de origen.

## Patrocinio en páginas de episodios

Los episodios importados de AnimeFLV.at tienen una página intermedia con un enlace directo a la reproducción en el origen. Para activar un anuncio de patrocinio directo configura `ANIME_EPISODE_SPONSOR_NAME` y `ANIME_EPISODE_SPONSOR_URL` (HTTPS) en el servidor. Si ya existe un enlace afiliado válido en `CDJAPAN_AFFILIATE_URL`, se muestra como alternativa. El anuncio va etiquetado como publicidad y el botón para continuar está disponible desde que abre la página.

## Piloto ShrinkMe

Genera en la cuenta del editor un enlace que apunte a `https://anime.nexodistrito.lat/frecuencia-cero/capitulo-1.mp4` y configura la URL corta en `SHRINKME_FRECUENCIA_CERO_URL`. Se muestra una descarga opcional marcada como publicidad en la ficha del corto original. Sin un enlace válido, la opción se oculta. El reproductor del corto y los destinos de las fichas importadas siguen usando sus rutas habituales.

### Banners en fichas de episodios de Anime

Para habilitar hasta tres banners de 300 × 250, configura en Vercel
`ANIME_EPISODE_ADSTERRA_1_URL`, `ANIME_EPISODE_ADSTERRA_2_URL` y
`ANIME_EPISODE_ADSTERRA_3_URL` con la URL HTTPS del script de cada unidad
aprobada para `anime.nexodistrito.lat`. Cada variable es opcional.
Para el banner 728 × 90 usa `ANIME_EPISODE_ADSTERRA_WIDE_URL` y
para Native Banner usa `ANIME_EPISODE_ADSTERRA_NATIVE_URL`.
La pantalla intermedia prioriza un banner compacto junto al botón de acceso y
usa Native Banner como alternativa. Los banners se cargan tras aceptar publicidad
y se retiran al revocar ese permiso. Para Manga se pueden configurar
`MANGA_CHAPTER_ADSTERRA_COMPACT_URL` y `MANGA_CHAPTER_ADSTERRA_NATIVE_URL`
con unidades aprobadas para `manga.nexodistrito.lat`.

### Páginas de manga para el lector

`MANGA_READER_ASSETS_URL` puede apuntar al dominio público HTTPS de R2 u otro
almacenamiento. Publica un archivo `<slug>/chapters.json` por obra con una lista como
`[{"id":"1","title":"Capítulo 1","pages":["1/001.webp","1/002.webp"]}]`.
Los archivos de cada capítulo se resuelven desde la misma carpeta de la obra.
Para reemplazar una salida importada, usa como `id` el identificador de su enlace
`/leer/`. El lector prioriza las páginas configuradas y mantiene los capítulos
externos que todavía no tengan imágenes propias. Usa únicamente páginas que tengas
permiso de publicar.
