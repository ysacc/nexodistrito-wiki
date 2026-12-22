"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { chooseEditionSponsor, inSponsorCooldown, isEditionSponsorPage, SPONSOR_KEY } from "./sponsor-rotation.mjs";

type Edition = "anime" | "manga";
type Offer = {name: string; href: string};
export function SponsoredOffer({ edition }: { edition: Edition }) {
  const [offer, setOffer] = useState<Offer | null>(null);
  const selected = useRef<Offer | null>(null);
  const lastClick = useRef(0);
  const active = useRef(false);
  useEffect(() => {
    selected.current = null;
    function sync() {
      const client = window as Window & { nexoConsent?: { current(): { advertising?: boolean } | null } };
      const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
      active.current = isEditionSponsorPage(edition, location.origin, location.pathname)
        && client.nexoConsent?.current()?.advertising === true && privacy.globalPrivacyControl !== true;
      if (!active.current) { setOffer(null); return; }
      let last = lastClick.current;
      try { last = Math.max(last, Number(localStorage.getItem(SPONSOR_KEY)) || 0); } catch {}
      if (inSponsorCooldown(last)) { setOffer(null); return; }
      selected.current ??= chooseEditionSponsor(edition);
      setOffer(selected.current);
    }
    sync();
    document.addEventListener("nexo:consent-change", sync);
    window.addEventListener("pageshow", sync);
    window.addEventListener("focus", sync);
    return () => {
      active.current = false;
      document.removeEventListener("nexo:consent-change", sync);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("focus", sync);
    };
  }, [edition]);

  function remember(event: MouseEvent<HTMLAnchorElement>) {
    if (!active.current || !event.nativeEvent.isTrusted || (event.type === "auxclick" && event.button !== 1)) return;
    lastClick.current = Date.now();
    try { localStorage.setItem(SPONSOR_KEY, String(lastClick.current)); } catch {}
    // The anchor opens normally; don't intercept the content CTA or launch another tab.
    window.setTimeout(() => setOffer(null), 0);
  }

  return offer ? <aside className="sponsored-offer" aria-label="Publicidad">
    <span className="sponsored-icon" aria-hidden="true">✦</span>
    <div className="sponsored-copy"><small>Publicidad · {offer.name}</small><strong>Oferta de patrocinador</strong><span>Opcional · Destino externo, en otra pestaña.</span></div>
    <a className="sponsored-action" href={offer.href} target="_blank" rel="sponsored noopener noreferrer"
      referrerPolicy="no-referrer" onClick={remember} onAuxClick={remember}>Ver oferta publicitaria ↗</a>
  </aside> : null;
}
