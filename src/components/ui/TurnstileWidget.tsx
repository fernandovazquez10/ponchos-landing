"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

interface TurnstileOptions {
  sitekey: string;
  action: string;
  language: string;
  theme: "light" | "dark" | "auto";
  size: "normal" | "flexible" | "compact";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string;
      remove: (widgetId: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  /** Identifica el formulario; el backend valida que coincida. */
  action: string;
  /** Recibe el token, o `null` si expiró o falló. Debe ser estable. */
  onTokenChange: (token: string | null) => void;
}

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Ancho mínimo que necesita el tamaño `flexible` de Turnstile. */
const FLEXIBLE_MIN_WIDTH = 300;

const errorClassName = "font-body text-sm text-red-600";

/**
 * Widget anti-bots de Cloudflare Turnstile. Cada token sirve una sola vez:
 * para pedir otro, hay que volver a montar el componente cambiando su `key`.
 */
export default function TurnstileWidget({
  action,
  onTokenChange,
}: TurnstileWidgetProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const turnstile = window.turnstile;
    if (!isReady || !siteKey || !container || !turnstile) {
      return;
    }

    const widgetId = turnstile.render(container, {
      sitekey: siteKey,
      action: action,
      language: "es",
      theme: "light",
      size:
        container.clientWidth < FLEXIBLE_MIN_WIDTH ? "compact" : "flexible",
      callback: (token) => {
        setHasError(false);
        onTokenChange(token);
      },
      "expired-callback": () => onTokenChange(null),
      "error-callback": () => {
        setHasError(true);
        onTokenChange(null);
      },
    });

    return () => {
      turnstile.remove(widgetId);
      onTokenChange(null);
    };
  }, [isReady, siteKey, action, onTokenChange]);

  if (!siteKey) {
    return (
      <p className={errorClassName}>
        El formulario no está disponible por el momento.
      </p>
    );
  }

  return (
    <div>
      <Script
        id="cf-turnstile"
        src={SCRIPT_URL}
        strategy="lazyOnload"
        onReady={() => setIsReady(true)}
        onError={() => setHasError(true)}
      />
      <div ref={containerRef} className="min-h-[65px]" />
      {hasError ? (
        <p role="alert" className={errorClassName}>
          No pudimos cargar la verificación. Revisa tu conexión o desactiva tu
          bloqueador de anuncios y recarga la página.
        </p>
      ) : null}
    </div>
  );
}
