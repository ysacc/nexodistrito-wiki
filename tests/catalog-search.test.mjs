import test from "node:test";
import assert from "node:assert/strict";
import { matchesCatalogQuery } from "../app/catalog-search.mjs";

test("matches titles with punctuation, accents, spacing and reordered words", () => {
  const komi = { title: "Komi-san wa Komyushou Desu", genres: ["Comedia", "Recuentos de la vida"] };
  for (const query of ["Komi san", "komisan", "  KOMI   SAN  ", "san komi", "komi comédia"]) {
    assert.equal(matchesCatalogQuery(komi, query), true, query);
  }
  assert.equal(matchesCatalogQuery(komi, "komi aventura"), false);
  assert.equal(matchesCatalogQuery({title:"Frieren: Beyond Journey’s End"}, "frieren journeys end"), true);
});
