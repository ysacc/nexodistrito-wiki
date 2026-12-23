import { validDirectConfig } from './sponsor-rotation.mjs';

export const EDITION_POPUNDER = Object.freeze({
  anime:'https://abscloud.org/1/53e43193dcd5ea7c788e37e8b12d5811',
  manga:'https://abscloud.org/1/b0a59eb0031b4e7f9d145b2ac11dcf94'
});
export const MONETAG_ONCLICK_SRC='https://al5sm.com/tag.min.js';
export const MONETAG_ONCLICK_ZONE='12550755';

export function eligiblePopunderPage(edition,placement,origin,pathname){
  return Object.hasOwn(EDITION_POPUNDER,edition) && origin===`https://${edition}.nexodistrito.lat` && (
    placement==='catalog' ? pathname==='/' : placement==='gateway' && /^\/ficha\//.test(pathname)
  );
}

export function choosePopunderProvider(config,sample){
  return validDirectConfig(config)?.enabled===true && Number.isFinite(sample) && sample>=0 && sample<1
    ? sample*100 < config.monetagWeight ? 'monetag' : 'adsterra'
    : null;
}

// The official provider owns its click handling and native frequency. No direct
// ad URL is bound to content links or counted as an impression by this controller.
export function createEditionPopunderController({edition,placement,origin,pathname,topLevel,document,reload,random=Math.random}){
  const correctPage=topLevel===true && eligiblePopunderPage(edition,placement,origin,pathname);
  let script=null, provider=null, reloading=false, sample;
  function revoke(){
    if(script && !reloading){
      reloading=true;
      script.remove();
      // Removing the tag alone cannot detach the provider's event listeners.
      reload();
    }
    return false;
  }
  function sync({permitted,guest,providerConsent,settings}){
    if(!correctPage || permitted!==true || guest!==true || providerConsent!==true || validDirectConfig(settings)?.enabled!==true)
      return revoke();
    sample ??= random();
    const next=choosePopunderProvider(settings,sample);
    if(!next || (provider && provider!==next))return revoke();
    if(reloading)return false;
    if(script)return true;
    if(document.querySelector('script[data-nexo-popunder]'))return false;
    script=document.createElement('script');
    script.dataset.nexoPopunder=next;
    if(next==='monetag'){
      script.dataset.zone=MONETAG_ONCLICK_ZONE;
      script.src=MONETAG_ONCLICK_SRC;
    }else{
      script.setAttribute('data-cfasync','false');
      script.src=EDITION_POPUNDER[edition];
    }
    provider=next;
    document.head.appendChild(script);
    return true;
  }
  return {sync,revoke,active:()=>Boolean(script)&&!reloading};
}

// If a TCF CMP is present, only explicit "GDPR does not apply" authorizes
// providers here. No guessed TCF vendor identifiers or cross-provider grants.
export function checkProviderConsent(api, { timeoutMs=2000 }={}){
  if(typeof api!=='function')return Promise.resolve(true);
  return new Promise(resolve=>{
    let done=false,listener;
    function finish(allowed){
      if(done)return;
      done=true;
      clearTimeout(timer);
      if(listener!==undefined){try{api('removeEventListener',2,()=>{},listener);}catch{}}
      resolve(allowed);
    }
    const timer=setTimeout(()=>finish(false),timeoutMs);
    try{
      api('addEventListener',2,(tc,success)=>{
        listener=tc?.listenerId;
        if(done){if(listener!==undefined){try{api('removeEventListener',2,()=>{},listener);}catch{}}return;}
        if(!success || !['tcloaded','useractioncomplete'].includes(tc?.eventStatus))return;
        finish(tc?.gdprApplies===false);
      });
    }catch{finish(false);}
  });
}
