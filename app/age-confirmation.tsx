"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function AgeConfirmation({ children, reveal }: {
  children: ReactNode;
  reveal: () => Promise<ReactNode>;
}) {
  const [content, setContent] = useState<ReactNode>(null);
  const [error, setError] = useState(false);
  const attempt = useRef(0);

  useEffect(() => {
    function reset(event: PageTransitionEvent) {
      if (event.persisted) {
        attempt.current++;
        setContent(null);
        setError(false);
      }
    }

    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  if (content) return content;

  return <form action={async () => {
    const currentAttempt = ++attempt.current;
    setError(false);
    try {
      const result = await reveal();
      if (attempt.current === currentAttempt) setContent(result);
    } catch {
      if (attempt.current === currentAttempt) setError(true);
    }
  }}>
    {children}
    {error && <p role="alert">No se pudo abrir el contenido. Vuelve a intentarlo.</p>}
  </form>;
}
