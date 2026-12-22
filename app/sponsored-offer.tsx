"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { chooseEditionSponsor, inSponsorCooldown, isEditionSponsorPage, SPONSOR_KEY, loadDirectConfig, checkGuestEligibility, MONETAG_DIRECT, EDITION_ADSTERRA, sharedLastSponsorClick, rememberSharedSponsorClick } from "./sponsor-rotation.mjs";

type Edition = "anime" | "manga";
type Offer = {name: string; href: string};
export function SponsoredOffer({ edition }: { edition: Edition }) {
  const [offer, setOffer] = useState<Offer | null>(null);
  const selected = useRef<Offer | null>(null);
  const lastClick = useRef(0);
  const active = useRef(false);
  useEffect(() => {
    selected.current = null;
    let config:Awaited<ReturnType<typeof loadDirectConfig>>=null, guest=false, alive=true;
    function sync() {
      const client = window as Window & { nexoConsent?: { current(): { advertising?: boolean } | null } };
      const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
      active.current = guest && config?.enabled===true && isEditionSponsorPage(edition, location.origin, location.pathname)
        && client.nexoConsent?.current()?.advertising === true && privacy.globalPrivacyControl !== true;
      if (!active.current) { setOffer(null); return; }
      let last = Math.max(lastClick.current,sharedLastSponsorClick());
      try { last = Math.max(last, Number(localStorage.getItem(SPONSOR_KEY)) || 0); } catch {}
      if (inSponsorCooldown(last,Date.now(),(config?.cooldownMinutes??15)*60000)) { setOffer(null); return; }
      selected.current ??= Math.random()*100 < (config?.monetagWeight??50) ? {name:"Monetag",href:MONETAG_DIRECT} : {name:"Adsterra",href:EDITION_ADSTERRA[edition]};
      setOffer(selected.current);
    }
    sync();
    Promise.all([loadDirectConfig(),checkGuestEligibility()]).then(([value,eligible])=>{if(alive){config=value;guest=eligible;sync();}});
    document.addEventListener("nexo:consent-change", sync);
    window.addEventListener("pageshow", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("nexo:sponsor-click",sync);
    return () => {
      alive=false;active.current = false;
      document.removeEventListener("nexo:consent-change", sync);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("nexo:sponsor-click",sync);
    };
  }, [edition]);

  function remember(event: MouseEvent<HTMLAnchorElement>) {
    if (!active.current || !event.nativeEvent.isTrusted || (event.type === "auxclick" && event.button !== 1)) return;
    lastClick.current = Date.now();
    rememberSharedSponsorClick(lastClick.current);
    try { localStorage.setItem(SPONSOR_KEY, String(lastClick.current)); } catch {}
    // The anchor opens normally; don't intercept the content CTA or launch another tab.
    window.setTimeout(() => setOffer(null), 0);
  }

  return offer ? <aside className="sponsored-offer" aria-label="Publicidad">
    <span className="sponsored-icon" aria-hidden="true">✦</span>
    <div className="sponsored-copy"><small>Publicidad · {offer.name}</small><strong>Descubre una oferta</strong><span>Enlace externo · Otra pestaña</span></div>
    <a className="sponsored-action" href={offer.href} target="_blank" rel="sponsored noopener noreferrer"
      referrerPolicy="no-referrer" aria-label="Ver oferta publicitaria en otra pestaña" onClick={remember} onAuxClick={remember}><span aria-hidden="true">↗</span></a>
  </aside> : null;
}
