import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chooseEditionSponsor, inSponsorCooldown, isEditionSponsorPage, EDITION_ADSTERRA, MONETAG_DIRECT, SPONSOR_INTERVAL } from '../app/sponsor-rotation.mjs';
import { createEditionPopunderController, choosePopunderProvider, eligiblePopunderPage, EDITION_POPUNDER, MONETAG_ONCLICK_SRC, MONETAG_ONCLICK_ZONE, checkProviderConsent } from '../app/popunder.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const offer=read('../app/sponsored-offer.tsx');
const gateway=read('../app/media-gateway.tsx');
const access=read('../app/content-access.tsx');
const catalog=read('../app/page.tsx');
const gate=read('../app/edition-popunder.tsx');
const css=read('../app/site.css');
const settings={enabled:true,monetagWeight:50,adsterraWeight:50,cooldownMinutes:15};
const permitted={settings,guest:true,providerConsent:true,permitted:true};

test('optional reader sponsor remains a separately labeled link, never a navigation interceptor',()=>{
  for(const edition of ['anime','manga']){
    assert.equal(chooseEditionSponsor(edition,2*SPONSOR_INTERVAL).href,MONETAG_DIRECT);
    assert.equal(chooseEditionSponsor(edition,3*SPONSOR_INTERVAL).href,EDITION_ADSTERRA[edition]);
    assert.equal(isEditionSponsorPage(edition,`https://${edition}.nexodistrito.lat`,'/ficha/obra/continuar'),true);
  }
  assert.equal(inSponsorCooldown(1000,2000),true);
  assert.match(offer,/Publicidad/);
  assert.match(offer,/target="_blank" rel="sponsored noopener noreferrer"/);
  assert.doesNotMatch(offer,/window\.open|document\.addEventListener\("click"/);
});

test('catalog and gateway use official gate, no notices, no double sponsor card, and preserve native content navigation',()=>{
  assert.match(catalog,/<EditionPopunder edition=\{edition\} placement="catalog"\/>/);
  assert.match(gateway,/<EditionPopunder edition=\{edition\} placement="gateway"\/>/);
  assert.match(gateway,/<ContentAccess href=\{href\}/);
  assert.doesNotMatch(gateway,/<SponsoredOffer|aria-describedby=.*ad-notice/);
  assert.match(access,/className="chapter-cta" href=\{href\}/);
  assert.match(access,/target=\{external \? "_blank"/);
  assert.doesNotMatch(access,/onClick|window\.open|ad-notice/);
  assert.doesNotMatch(catalog,/CatalogClickSponsor|data-ad-supported/);
  assert.doesNotMatch(css,/data-ad-supported|content-ad-notice|catalog-ad-notice/);
  assert.match(gate,/advertising===true/);
  assert.match(gate,/globalPrivacyControl!==true/);
  assert.match(gate,/checkGuestEligibility\(\)/);
  assert.match(gate,/nexo:consent-change/);
});

function fixture(edition='anime', options={}){
  const scripts=[];let reloads=0;
  const controller=createEditionPopunderController({
    edition,placement:'catalog',origin:`https://${edition}.nexodistrito.lat`,pathname:'/',topLevel:true,random:()=>.25,
    reload:()=>reloads++,
    document:{querySelector:()=>scripts[0]??null,head:{appendChild:script=>scripts.push(script)},createElement:()=>({
      dataset:{},attrs:{},setAttribute(k,v){this.attrs[k]=v;},remove(){this.removed=true;}
    })},...options
  });
  return {controller,scripts,reloads:()=>reloads};
}
test('both editions use exact official Monetag zone on its selected weighted arm',()=>{
  for(const edition of ['anime','manga']){
    const x=fixture(edition);
    assert.equal(x.controller.sync(permitted),true);
    assert.equal(x.controller.sync(permitted),true);
    assert.equal(x.scripts.length,1);
    assert.equal(x.scripts[0].src,MONETAG_ONCLICK_SRC);
    assert.equal(x.scripts[0].dataset.zone,MONETAG_ONCLICK_ZONE);
    assert.equal(x.scripts[0].dataset.nexoPopunder,'monetag');
  }
});
test('Adsterra uses edition-specific exact approved script and data-cfasync attribute',()=>{
  for(const edition of ['anime','manga']){
    const x=fixture(edition,{random:()=>.75});
    assert.equal(x.controller.sync(permitted),true);
    assert.equal(x.scripts.length,1);
    assert.equal(x.scripts[0].src,EDITION_POPUNDER[edition]);
    assert.equal(x.scripts[0].attrs['data-cfasync'],'false');
    assert.equal(x.scripts[0].dataset.zone,undefined);
  }
});
test('weights are exclusive and invalid central config fails closed',()=>{
  assert.equal(choosePopunderProvider({...settings,monetagWeight:0,adsterraWeight:100},0),'adsterra');
  assert.equal(choosePopunderProvider({...settings,monetagWeight:100,adsterraWeight:0},.999),'monetag');
  assert.equal(choosePopunderProvider(settings,.4999),'monetag');
  assert.equal(choosePopunderProvider(settings,.5),'adsterra');
  assert.equal(choosePopunderProvider({...settings,enabled:false},.5),null);
  assert.equal(choosePopunderProvider({...settings,monetagWeight:60},.5),null);
  assert.equal(choosePopunderProvider(null,.5),null);
});
test('reject non-production, wrong edition, embedded, wrong route and all missing permissions or unknown guests',()=>{
  for(const override of [{origin:'https://manga.nexodistrito.lat'},{origin:'https://localhost'},{topLevel:false},{pathname:'/cuenta/'},{placement:'gateway',pathname:'/privacidad/'}]){
    const x=fixture('anime',override);assert.equal(x.controller.sync(permitted),false);assert.equal(x.scripts.length,0);
  }
  assert.equal(eligiblePopunderPage('manga','gateway','https://manga.nexodistrito.lat','/ficha/obra/leer/1'),true);
  for(const override of [{permitted:false},{guest:false},{guest:null},{providerConsent:false},{providerConsent:null},{settings:null},{settings:{...settings,enabled:false}}]){
    const x=fixture();assert.equal(x.controller.sync({...permitted,...override}),false);assert.equal(x.scripts.length,0);
  }
});
test('revocation, session change or provider rotation reloads once instead of leaving listeners or stacking tags',()=>{
  for(const override of [{permitted:false},{guest:false},{providerConsent:false},{settings:{...settings,monetagWeight:0,adsterraWeight:100}}]){
    const x=fixture();
    x.controller.sync(permitted);
    assert.equal(x.controller.sync({...permitted,...override}),false);
    x.controller.revoke();x.controller.sync(permitted);
    assert.equal(x.scripts.length,1);assert.equal(x.scripts[0].removed,true);assert.equal(x.reloads(),1);
    assert.equal(x.controller.active(),false);
  }
});
test('provider CMP gate: only confirmed non-applicability, no guessed vendor ids; timeout and malformed fail closed',async()=>{
  assert.equal(await checkProviderConsent(undefined),true);
  for(const gdprApplies of [false,true,undefined]){
    const calls=[];
    const api=(command,v,callback,id)=>{
      calls.push([command,v,id]);
      if(command==='addEventListener')callback({listenerId:9,eventStatus:'tcloaded',gdprApplies},true);
    };
    assert.equal(await checkProviderConsent(api),gdprApplies===false);
    assert.equal(calls[1][0],'removeEventListener');
  }
  assert.equal(await checkProviderConsent(()=>{}, {timeoutMs:1}),false);
  assert.equal(await checkProviderConsent(()=>{throw new Error('CMP failure');}),false);
});
