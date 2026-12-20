"use client";

import { useEffect, useState } from "react";

const links = {
  anime: "https://araplhn.org/4/619a6f8d996ec156e9d3264847bcac3c",
  manga: "https://araplhn.org/4/c7a5f0db37d4314148b7f03a6cfd8c83",
};

export function SponsoredOffer({ edition }: { edition: keyof typeof links }) {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    function sync() {
      const client = window as Window & { nexoConsent?: { current(): { advertising?: boolean } | null } };
      const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
      setAllowed(client.nexoConsent?.current()?.advertising === true && privacy.globalPrivacyControl !== true);
    }
    sync();
    document.addEventListener("nexo:consent-change", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      document.removeEventListener("nexo:consent-change", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  return allowed ? <a className="sponsored-action" href={links[edition]} target="_blank"
    rel="sponsored noopener noreferrer">Ver oferta patrocinada ↗</a> : null;
}
