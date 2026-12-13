export function mangaChapterId(url) {
  try {
    const link = new URL(url);
    if (link.origin !== "https://lectortmo.vip" || link.username || link.password) return null;
    return /^\/manga-chapter\/([a-z0-9-]{1,180})\/?$/.exec(link.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}
