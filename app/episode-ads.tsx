"use client";

import { useEffect, useRef, useState } from "react";

export type EpisodeAd = { key: string; src: string; format: "compact" | "wide" | "native" };
type Sponsor = { title: string; description: string; url: string; cta: string };
type ConsentWindow = Window & {
  nexoConsent?: { current: () => { advertising?: boolean } | null };
};

function frameDocument(ad: EpisodeAd) {
  const src = ad.src.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const content = ad.format === "native"
    ? `<div id="container-${ad.key}"></div><script async data-cfasync="false" src="${src}"></script>`
    : `<script>window.atOptions=${JSON.stringify({ key:ad.key, format:"iframe", width:300, height:250, params:{} })}</script>
       <script data-cfasync="false" src="${src}"></script>`;
  return `<!doctype html><html lang="es"><meta charset="utf-8">
    <style>html,body{margin:0;overflow:hidden;background:transparent}</style>
    <body>${content}<script>
      function report(){
        const creative=document.querySelector('iframe,img,a');
        if(!creative || creative.getBoundingClientRect().height<20)return;
        parent.postMessage({type:'nexo-episode-ad-size',height:document.body.scrollHeight},'*');
      }
      new ResizeObserver(report).observe(document.body);
      new MutationObserver(report).observe(document.body,{childList:true,subtree:true});
      document.addEventListener('load',report,true);
      report();
    </script></body></html>`;
}

function DisplayUnit({ ad, onEmpty }: { ad: EpisodeAd; onEmpty: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(onEmpty, 6500);
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== "nexo-episode-ad-size") return;
      const value = event.data.height;
      if (typeof value !== "number" || !Number.isFinite(value) || value < 20) return;
      window.clearTimeout(timer);
      setHeight(ad.format === "native" ? Math.min(280, Math.ceil(value)) : 250);
    };
    window.addEventListener("message", receive);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("message", receive);
    };
  }, [ad, onEmpty]);

  return <aside className={`gateway-ad${height ? "" : " gateway-ad-pending"}`} aria-label="Publicidad" aria-hidden={!height}>
    {Boolean(height) && <p>Publicidad</p>}
    <iframe ref={frame} title="Publicidad de Adsterra" width="100%" height={height || 250}
      tabIndex={height ? 0 : -1} referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-popups" srcDoc={frameDocument(ad)}/>
  </aside>;
}

export function EpisodeAds({ units, sponsor }: { units: EpisodeAd[]; sponsor?: Sponsor | null }) {
  const [allowed, setAllowed] = useState(false);
  const [compactFits, setCompactFits] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);

  useEffect(() => {
    if (!units.length && !sponsor) return;
    const viewport = window.matchMedia("(min-width: 340px)");
    const update = () => {
      const consent = (window as ConsentWindow).nexoConsent?.current();
      setAllowed(consent?.advertising === true &&
        (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true);
      setCompactFits(viewport.matches);
    };
    document.addEventListener("nexo:consent-change", update);
    window.addEventListener("pageshow", update);
    viewport.addEventListener("change", update);
    update();
    return () => {
      document.removeEventListener("nexo:consent-change", update);
      window.removeEventListener("pageshow", update);
      viewport.removeEventListener("change", update);
    };
  }, [units, sponsor]);

  if (!allowed) return null;
  const available = units.filter(unit => !failed.includes(unit.key));
  const unit = (compactFits ? available.find(ad => ad.format === "compact") : undefined)
    ?? available.find(ad => ad.format === "native");
  if (unit) return <DisplayUnit key={unit.key} ad={unit} onEmpty={() => setFailed(previous => [...previous, unit.key])}/>;
  if (!sponsor) return null;
  return <aside className="gateway-ad gateway-sponsor" aria-label="Publicidad">
    <p>Publicidad</p><strong>{sponsor.title}</strong>
    <a href={sponsor.url} target="_blank" rel="sponsored noopener noreferrer">{sponsor.cta} ↗</a>
  </aside>;
}
