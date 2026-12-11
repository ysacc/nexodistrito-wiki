"use client";

import { useState } from "react";

export function CatalogCover({ src, title, className }: {
  src?: string | null;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className={["catalog-cover-placeholder",className].filter(Boolean).join(" ")} aria-hidden="true">
      <span>{title}</span>
    </div>;
  }

  return <img className={className} src={src} alt="" width={512} height={341} loading="lazy"
    referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}
