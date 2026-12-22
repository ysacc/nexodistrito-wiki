import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chooseEditionSponsor, launchContentSponsor, inSponsorCooldown, isEditionSponsorPage, EDITION_ADSTERRA, MONETAG_DIRECT, SPONSOR_INTERVAL } from '../app/sponsor-rotation.mjs';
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
 assert.match(gateway,/<ContentAccess edition=\{edition\} href=\{href\}/);assert.match(gateway,/<SponsoredOffer edition=\{edition\}/);
});

test('catalog and gateway share disclosed, consent-gated click rules',()=>{
 const access=readFileSync(new URL('../app/content-access.tsx',import.meta.url),'utf8');
 assert.match(access,/advertising===true/);assert.match(access,/globalPrivacyControl!==true/);
 assert.match(access,/aria-describedby/);assert.match(access,/!external/);
 assert.match(access,/className="chapter-cta" href=\{href\}/);
 const calls=[],writes=[],now=SPONSOR_INTERVAL*10,event={isTrusted:true,button:0};
 for(const edition of ['anime','manga']){
 const options={eligible:true,last:0,now,adsterra:EDITION_ADSTERRA[edition],random:()=>.1,open:(...v)=>calls.push(v),remember:t=>writes.push(t)};
 assert.equal(launchContentSponsor({...event,ctrlKey:true},options),false);
 assert.equal(launchContentSponsor(event,{...options,eligible:false}),false);
 assert.equal(launchContentSponsor(event,{...options,last:now-1}),false);
 assert.equal(launchContentSponsor(event,options),true);
 assert.deepEqual(calls.at(-1),[MONETAG_DIRECT,'_blank','noopener,noreferrer']);
 assert.equal(launchContentSponsor(event,{...options,random:()=>.9}),true);
 assert.deepEqual(calls.at(-1),[EDITION_ADSTERRA[edition],'_blank','noopener,noreferrer']);
 }
});
