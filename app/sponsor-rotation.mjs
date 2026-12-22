export const SPONSOR_INTERVAL = 15 * 60 * 1000;
export const SPONSOR_KEY = 'nexo-sponsored-last-click-v1';
export const MONETAG_DIRECT = 'https://uplcm.com/4/12544402';
export const EDITION_ADSTERRA = {
  anime: 'https://araplhn.org/4/619a6f8d996ec156e9d3264847bcac3c',
  manga: 'https://araplhn.org/4/c7a5f0db37d4314148b7f03a6cfd8c83',
};
export function chooseEditionSponsor(edition, time=Date.now()) {
  if (!Object.hasOwn(EDITION_ADSTERRA,edition)) return null;
  return Math.floor(time/SPONSOR_INTERVAL)%2===0
    ? {name:'Monetag',href:MONETAG_DIRECT}
    : {name:'Adsterra',href:EDITION_ADSTERRA[edition]};
}
export function inSponsorCooldown(lastClick,now=Date.now(),interval=SPONSOR_INTERVAL) {
  const value=Number(lastClick);
  return Number.isFinite(value)&&value>0&&now>=value&&now-value<interval;
}
export function isEditionSponsorPage(edition,origin,path) {
  return Object.hasOwn(EDITION_ADSTERRA,edition) &&
    origin===`https://${edition}.nexodistrito.lat` &&
    /^\/ficha\//.test(path);
}

// Deliberate same-tab content navigation may open one clearly disclosed sponsor.
export function launchContentSponsor(event, {eligible, last, now=Date.now(), random=Math.random, adsterra, open, remember, config={enabled:true,monetagWeight:50,adsterraWeight:50,cooldownMinutes:15}}) {
  if (!validDirectConfig(config)?.enabled || !eligible || !event.isTrusted || event.defaultPrevented || event.button!==0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || inSponsorCooldown(last,now,config.cooldownMinutes*60000)) return false;
  const href=random()*100<config.monetagWeight ? MONETAG_DIRECT : adsterra;
  if(!href)return false;
  remember(now); // one attempt; preserve normal navigation even if popup is blocked
  try { open(href,'_blank','noopener,noreferrer'); } catch {}
  return true;
}

export function validDirectConfig(value){
  return value && typeof value.enabled==='boolean' && Number.isInteger(value.monetagWeight) &&
    Number.isInteger(value.adsterraWeight) && value.monetagWeight>=0 && value.adsterraWeight>=0 &&
    value.monetagWeight+value.adsterraWeight===100 && Number.isInteger(value.cooldownMinutes) &&
    value.cooldownMinutes>=0 && value.cooldownMinutes<=1440 ? value : null;
}
export async function loadDirectConfig(){
  try{
    const response=await fetch('https://games.nexodistrito.lat/api/ads/direct-selection-config',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)});
    return response.ok ? validDirectConfig(await response.json()) : null;
  }catch{return null;}
}
export async function checkGuestEligibility(){
  try{
    const response=await fetch('https://nexodistrito.lat/identity/ecosystem-session/',{cache:'no-store',credentials:'include',signal:AbortSignal.timeout(8000)});
    return response.ok && (await response.json()).signedIn===false;
  }catch{return false;}
}

export function sharedLastSponsorClick(){
  try{return Number(document.cookie.match(/(?:^|;\s*)nexo_sponsored_last_click_v1=(\d+)(?:;|$)/)?.[1])||0;}catch{return 0;}
}
export function rememberSharedSponsorClick(time){
  try{document.cookie='nexo_sponsored_last_click_v1='+time+'; Domain=nexodistrito.lat; Path=/; Secure; SameSite=Lax; Max-Age=86400';}catch{}
}
