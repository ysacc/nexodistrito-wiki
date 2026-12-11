import test from "node:test";
import assert from "node:assert/strict";
import { createAnimeProvider } from "../app/api/v1/anime/provider.mjs";
import { catalogResponse, detailResponse, searchResponse } from "../app/api/v1/anime/contract.mjs";

const env = { ANIME_PROVIDER_URL: "https://provider.example", ANIME_PROVIDER_API_KEY: "fixture" };

test("normalizes upstream catalog, searches and details without exposing playback URLs", async () => {
  const calls = [];
  const record = {slug:"anime-demo",title:"Anime de prueba",image:"https://animeflv.net/uploads/animes/covers/1.jpg",description:"Sinopsis",episodes:[{url:"https://example.com/video"}]};
  const service = createAnimeProvider(env, async (url, options) => {
    calls.push(url.href);
    assert.equal(options.headers["X-API-Key"], "fixture");
    assert.equal(options.redirect, "error");
    const data = url.pathname.endsWith("/info") ? record : {results:[record,record,{slug:"../bad",title:"Bad"}]};
    return Response.json({success:true,source:"animeflv",data});
  });
  const catalog = await service.catalog();
  assert.equal(catalog.length, 1);
  const json = await catalogResponse(catalog,new URLSearchParams()).json();
  assert.equal(json.source, "mixed");
  assert.equal(json.items[0].id, "animeflv-anime-demo");
  assert.equal(json.items[0].coverUrl, record.image);
  const results = await service.search("   prueba   ");
  assert.equal((await searchResponse(results,new URLSearchParams({q:"prueba"})).json()).items.length, 1);
  const detail = await service.detail("animeflv-anime-demo");
  const dto = await detailResponse([detail],detail.slug).json();
  assert.equal(dto.source, "animeflv");
  assert.equal(dto.item.synopsis, "Sinopsis");
  assert.equal(JSON.stringify(dto).includes("example.com/video"), false);
  assert.equal(await service.detail("animeflv-../bad"), null);
  assert.deepEqual(calls, [
    "https://provider.example/api/v1/anime/catalog?page=1&provider=animeflv",
    "https://provider.example/api/v1/anime/search?q=prueba&domain=www3.animeflv.net",
    "https://provider.example/api/v1/anime/info?url=https%3A%2F%2Fwww3.animeflv.net%2Fanime%2Fanime-demo",
  ]);
});

test("missing config, HTTP failure and invalid source leave the editorial path available", async () => {
  const disabled = createAnimeProvider({}, () => assert.fail("Unexpected fetch"));
  assert.deepEqual(await disabled.catalog(), []);
  assert.deepEqual(await createAnimeProvider(env, async () => new Response("",{status:403})).catalog(), []);
  assert.deepEqual(await createAnimeProvider(env, async () => Response.json({success:true,source:"other",data:{results:[]}})).search("anime"), []);
});
