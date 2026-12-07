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
