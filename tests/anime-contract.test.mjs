import assert from "node:assert/strict";
import test from "node:test";
import { catalogResponse, detailResponse, searchResponse } from "../app/api/v1/anime/contract.mjs";

const entries = [
  {
    slug: "frecuencia-cero",
    title: "Frecuencia Cero",
    section: "Anime",
    body: "Corto ilustrado de ciencia ficción.",
    genres: ["Ciencia ficción"],
  },
  {
    slug: "frieren",
    title: "Frieren: Beyond Journey’s End",
    section: "Anime",
    body: "Una maga elfa emprende un nuevo viaje.",
    genres: ["Fantasía", "Aventura"],
  },
  {
    slug: "frecuencia-cero",
    title: "Frecuencia Cero",
    section: "Manga",
    body: "Contenido de la edición Manga.",
    genres: ["Ciencia ficción"],
  },
];

test("catalog paginates only Anime records and returns stable editorial metadata", async () => {
  const response = catalogResponse(entries, new URLSearchParams("page=2&limit=1"));
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("vary"), "Host");
  assert.match(response.headers.get("cache-control"), /s-maxage=300/);
  assert.deepEqual(body.pagination, { page: 2, limit: 1, total: 2, totalPages: 2 });
  assert.deepEqual(body.items[0], {
    id: "frieren",
    title: "Frieren: Beyond Journey’s End",
    coverUrl: "https://anime.nexodistrito.lat/covers/frieren.webp",
    synopsis: "Una maga elfa emprende un nuevo viaje.",
    genres: ["Fantasía", "Aventura"],
    detailUrl: "https://anime.nexodistrito.lat/ficha/frieren",
  });
});

test("search is accent-insensitive and genre filtering is exact", async () => {
  const search = await searchResponse(entries, new URLSearchParams("q=ciencia%20ficcion"));
  assert.deepEqual((await search.json()).items.map(item => item.id), ["frecuencia-cero"]);

  const genre = await catalogResponse(entries, new URLSearchParams("genre=fantasia"));
  assert.deepEqual((await genre.json()).items.map(item => item.id), ["frieren"]);
});

test("invalid pagination and search queries return explicit no-store errors", async () => {
  const invalidPage = catalogResponse(entries, new URLSearchParams("page=0"));
  const invalidLimit = catalogResponse(entries, new URLSearchParams("limit=51"));
  const shortQuery = searchResponse(entries, new URLSearchParams("q=a"));

  assert.equal(invalidPage.status, 400);
  assert.deepEqual(await invalidPage.json(), {
    error: { code: "invalid_page", message: "page debe ser un entero positivo." },
  });
  assert.equal(invalidLimit.status, 400);
  assert.equal(shortQuery.status, 400);
  assert.equal(shortQuery.headers.get("cache-control"), "no-store");
});

test("detail returns a 404 for non-Anime or unknown identifiers", async () => {
  const response = detailResponse(entries, "missing");
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    error: { code: "anime_not_found", message: "No se encontró esa ficha de Anime." },
  });
});
