"use client";

import { useEffect, useRef, useState } from "react";
import { EDITION_ADSTERRA, SPONSOR_KEY, isEditionSponsorPage, launchContentSponsor, loadDirectConfig, checkGuestEligibility, sharedLastSponsorClick, rememberSharedSponsorClick } from "./sponsor-rotation.mjs";

type Edition="anime"|"manga";
function permitted(edition: Edition) {
  const site=window as Window & { nexoConsent?: {current(): {advertising?:boolean}|null} };
  const privacy=navigator as Navigator & {globalPrivacyControl?:boolean};
  return location.origin===`https://${edition}.nexodistrito.lat` && (location.pathname==="/" || isEditionSponsorPage(edition,location.origin,location.pathname))
    && site.nexoConsent?.current()?.advertising===true && privacy.globalPrivacyControl!==true;
}
export function ContentAccess({edition,href,action,external=false}: {edition:Edition;href:string;action:string;external?:boolean}) {
  const [allowed,setAllowed]=useState(false);
  const last=useRef(0);
  const config=useRef<Awaited<ReturnType<typeof loadDirectConfig>>>(null);
  const guest=useRef(false);
  const internal=!external && href.startsWith("/") && !href.startsWith("//");
  useEffect(()=>{
    function sync(){setAllowed(internal && guest.current && config.current?.enabled===true && permitted(edition));}
    let alive=true;
    Promise.all([loadDirectConfig(),checkGuestEligibility()]).then(([value,eligible])=>{if(alive){config.current=value;guest.current=eligible;sync();}});
    sync();
    document.addEventListener("nexo:consent-change",sync);
    window.addEventListener("pageshow",sync);
    return ()=>{alive=false;document.removeEventListener("nexo:consent-change",sync);window.removeEventListener("pageshow",sync);}
  },[internal,edition]);
  return <>
    {allowed && <span className="content-ad-notice" id="content-ad-notice">Publicidad: al continuar, puede abrirse una oferta en otra pestaña.</span>}
    <a className="chapter-cta" href={href} target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer nofollow" : undefined}
      aria-describedby={allowed?"content-ad-notice":undefined}
      onClick={event=>{
        if(!allowed || !internal || !permitted(edition))return;
        let recent=Math.max(last.current,sharedLastSponsorClick());
        try{recent=Math.max(recent,Number(localStorage.getItem(SPONSOR_KEY))||0);}catch{}
        const launched=launchContentSponsor(event.nativeEvent,{
          eligible:true,last:recent,config:config.current,adsterra:EDITION_ADSTERRA[edition],
          open:(url:string,target:string,features:string)=>window.open(url,target,features),
          remember(time:number){last.current=time;rememberSharedSponsorClick(time);try{localStorage.setItem(SPONSOR_KEY,String(time));}catch{}}
        });
        if(launched)window.dispatchEvent(new Event("nexo:sponsor-click"));
      }}>{action} <span aria-hidden="true">{external ? "↗" : "→"}</span></a>
  </>;
}

// The catalog is rendered partly on the server and filtered on the client.
export function CatalogClickSponsor({edition}:{edition:Edition}) {
  const ref=useRef<HTMLParagraphElement>(null);
  useEffect(()=>{
    let last=0, config:Awaited<ReturnType<typeof loadDirectConfig>>=null, guest=false, alive=true;
    const selector=".wiki-card a[href^='/ficha/'], .wiki-discovery a[href^='/ficha/'], a.wiki-feature[href^='/ficha/']";
    function sync(){
      const eligible=location.pathname==="/" && guest && config?.enabled===true && permitted(edition);
      if(ref.current)ref.current.hidden=!eligible;
      for(const link of document.querySelectorAll<HTMLAnchorElement>(selector)){
        const allow=eligible && !link.target && !link.hasAttribute("download");
        link.toggleAttribute("data-ad-supported",allow);
        if(allow)link.setAttribute("aria-describedby","catalog-ad-notice");
        else if(link.getAttribute("aria-describedby")==="catalog-ad-notice")link.removeAttribute("aria-describedby");
      }
    }
    function click(event:globalThis.MouseEvent){
      const link=event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(selector):null;
      if(!link || !link.hasAttribute("data-ad-supported") || link.target || !permitted(edition) || location.pathname!=="/")return;
      let recent=Math.max(last,sharedLastSponsorClick());
      try{recent=Math.max(recent,Number(localStorage.getItem(SPONSOR_KEY))||0);}catch{}
      launchContentSponsor(event,{eligible:true,last:recent,config,adsterra:EDITION_ADSTERRA[edition],
        open:(url:string,target:string,features:string)=>window.open(url,target,features),
        remember(time:number){last=time;rememberSharedSponsorClick(time);try{localStorage.setItem(SPONSOR_KEY,String(time));}catch{}}
      });
    }
    sync();
    Promise.all([loadDirectConfig(),checkGuestEligibility()]).then(([value,eligible])=>{if(alive){config=value;guest=eligible;sync();}});
    const observer=new MutationObserver(sync);
    observer.observe(document.body,{childList:true,subtree:true});
    document.addEventListener("click",click);
    document.addEventListener("nexo:consent-change",sync);
    window.addEventListener("pageshow",sync);
    return ()=>{
      alive=false;observer.disconnect();document.removeEventListener("click",click);document.removeEventListener("nexo:consent-change",sync);window.removeEventListener("pageshow",sync);
    };
  },[edition]);
  return <p ref={ref} id="catalog-ad-notice" className="content-ad-notice" hidden>Publicidad: al elegir una obra, puede abrirse una oferta en otra pestaña.</p>;
}
