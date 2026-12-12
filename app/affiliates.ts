const editorial = "https://www.cdjapan.co.jp/searches?term.media_format=books";
export function cdJapanLink() {
  const configured = process.env.CDJAPAN_AFFILIATE_URL;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" && ["www.cdjapan.co.jp","cdjapan.co.jp"].includes(url.hostname)
          && !url.username && !url.password && !url.port) {
        return {url:url.href,sponsored:true};
      }
    } catch {}
  }
  return {url:editorial,sponsored:false};
}

export function animeSponsor() {
  const configured = process.env.ANIME_EPISODE_SPONSOR_URL;
  const title = process.env.ANIME_EPISODE_SPONSOR_NAME?.trim().slice(0, 100);
  if (configured && title) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" && !url.username && !url.password && !url.port) {
        return { url:url.href, title, description:"Patrocinador de NexoDistrito Anime.", cta:"Visitar al patrocinador" };
      }
    } catch {}
  }
  const affiliate = cdJapanLink();
  return affiliate.sponsored
    ? { url:affiliate.url, title:"CDJapan", description:"Explora su catálogo. NexoDistrito puede recibir una comisión por las compras desde este enlace.", cta:"Explorar CDJapan" }
    : null;
}

export function shrinkMeOriginalLink() {
  const configured = process.env.SHRINKME_FRECUENCIA_CERO_URL;
  if (!configured) return null;

  try {
    const url = new URL(configured);
    const supportedHosts = ["shrinkme.io", "www.shrinkme.io", "shrinkme.click", "www.shrinkme.click", "shrinki.cc"];
    if (url.protocol === "https:" && supportedHosts.includes(url.hostname) &&
        !url.username && !url.password && !url.port && /^\/[a-zA-Z0-9_-]{1,100}\/?$/.test(url.pathname)) {
      return url.href;
    }
  } catch {}
  return null;
}
