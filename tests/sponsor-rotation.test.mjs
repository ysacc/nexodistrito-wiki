import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chooseEditionSponsor, inSponsorCooldown, isEditionSponsorPage, EDITION_ADSTERRA, MONETAG_DIRECT, SPONSOR_INTERVAL } from '../app/sponsor-rotation.mjs';
const offer=readFileSync(new URL('../app/sponsored-offer.tsx',import.meta.url),'utf8');
const gateway=readFileSync(new URL('../app/media-gateway.tsx',import.meta.url),'utf8');
test('Monetag and the edition-specific Adsterra links rotate without unapproved destinations',()=>{
 for(const edition of ['anime','manga']){
  assert.equal(chooseEditionSponsor(edition,2*SPONSOR_INTERVAL).href,MONETAG_DIRECT);
  assert.equal(chooseEditionSponsor(edition,3*SPONSOR_INTERVAL).href,EDITION_ADSTERRA[edition]);
  assert.equal(isEditionSponsorPage(edition,`https://${edition}.nexodistrito.lat`,'/ficha/obra/continuar'),true);
  assert.equal(isEditionSponsorPage(edition,'https://other.nexodistrito.lat','/ficha/obra/continuar'),false);
  assert.equal(isEditionSponsorPage(edition,`https://${edition}.nexodistrito.lat`,'/cuenta/'),false);
 }
 assert.equal(chooseEditionSponsor('unknown'),null);
});
test('frequency cap and consent fail safely; content actions never launch an external sponsor',()=>{
 const now=5*SPONSOR_INTERVAL; assert.equal(inSponsorCooldown(now-1000,now),true);assert.equal(inSponsorCooldown(now-SPONSOR_INTERVAL,now),false);
 assert.match(offer,/advertising === true/);assert.match(offer,/globalPrivacyControl !== true/);
 assert.match(offer,/event\.nativeEvent\.isTrusted/);assert.match(offer,/Publicidad/);assert.match(offer,/target="_blank" rel="sponsored noopener noreferrer"/);
 assert.doesNotMatch(offer,/window\.open|document\.addEventListener\("click"/);
 assert.match(gateway,/className="chapter-cta" href=\{href\}/);assert.match(gateway,/<SponsoredOffer edition=\{edition\}/);
});
