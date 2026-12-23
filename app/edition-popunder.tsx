"use client";
import { useEffect } from "react";
import { loadDirectConfig, checkGuestEligibility } from "./sponsor-rotation.mjs";
import { createEditionPopunderController, eligiblePopunderPage, checkProviderConsent } from "./popunder.mjs";

type Edition="anime"|"manga";
type Placement="catalog"|"gateway";
type ConsentWindow=Window & {
  nexoConsent?: {current:()=>{advertising?:boolean}|null};
  __tcfapi?: (...args: any[])=>void;
};
export function EditionPopunder({edition,placement}:{edition:Edition;placement:Placement}){
  useEffect(()=>{
    let alive=true, revision=0;
    const win=window as ConsentWindow;
    const nav=navigator as Navigator & {globalPrivacyControl?:boolean};
    function permitted(){
      return window.top===window.self && eligiblePopunderPage(edition,placement,location.origin,location.pathname) &&
        win.nexoConsent?.current()?.advertising===true && nav.globalPrivacyControl!==true;
    }
    const controller=createEditionPopunderController({
      edition,placement,origin:location.origin,pathname:location.pathname,topLevel:window.top===window.self,
      document,reload:()=>location.reload()
    });
    async function refresh(){
      const id=++revision;
      if(!permitted()){controller.revoke();return;}
      const [settings,guest,providerConsent]=await Promise.all([
        loadDirectConfig(),checkGuestEligibility(),checkProviderConsent(win.__tcfapi?.bind(win))
      ]);
      if(!alive || id!==revision)return;
      controller.sync({settings,guest,providerConsent,permitted:permitted()});
    }
    const sync=()=>{void refresh().catch(()=>controller.revoke());};
    const visible=()=>{if(document.visibilityState==="visible")sync();};
    document.addEventListener("nexo:consent-change",sync);
    document.addEventListener("visibilitychange",visible);
    window.addEventListener("pageshow",sync);
    window.addEventListener("focus",sync);
    sync();
    return ()=>{
      alive=false;revision++;
      document.removeEventListener("nexo:consent-change",sync);
      document.removeEventListener("visibilitychange",visible);
      window.removeEventListener("pageshow",sync);
      window.removeEventListener("focus",sync);
      controller.revoke();
    };
  },[edition,placement]);
  return null;
}
