"use client";

import { useEffect, useRef, useState } from "react";

export function CatalogCover({ src, title, className }: {
  src?: string | null;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const element = image.current;
    if (element?.complete && !element.naturalWidth) setFailed(true);
  }, []);
  if (!src || failed) {
    return <div className={["catalog-cover-placeholder",className].filter(Boolean).join(" ")} aria-hidden="true">
      <span>{title}</span>
    </div>;
  }

  return <img ref={image} className={className} src={src} alt="" width={512} height={341} loading="lazy"
    referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}
