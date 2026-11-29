/**
 * Content-Security-Policy de la web: que puede cargar y desde donde. La
 * construye proxy.ts en cada peticion, con un nonce nuevo cada vez.
 *
 * - script-src: sin 'unsafe-inline'. Solo se ejecutan los scripts que llevan
 *   el nonce de esta peticion (Next.js se lo pone a los suyos; el del tema lo
 *   recibe en layout.tsx). 'strict-dynamic' deja ejecutar lo que esos scripts
 *   carguen despues (el boton de Google, Vercel Analytics). Un script colado
 *   por un XSS no lleva el nonce y el navegador no lo ejecuta. En desarrollo
 *   hace falta ademas 'unsafe-eval' (recarga en caliente).
 * - style-src: sigue con 'unsafe-inline' (fuera de alcance de la #16).
 * - connect-src: en produccion, solo la propia web, la API y Google. El token
 *   va en localStorage: si hubiera un XSS, no podria mandarlo fuera. En
 *   desarrollo la URL de la API se cambia en Configuracion: cualquier https y
 *   localhost.
 * - frame-ancestors 'none': nadie puede meter la web en un iframe (clickjacking).
 */
export interface CspOptions {
  /** Valor aleatorio de esta peticion: solo los scripts que lo llevan se ejecutan. */
  nonce: string;
  isDev: boolean;
  /** NEXT_PUBLIC_API_URL: la unica API a la que la web puede conectarse en produccion. */
  apiUrl?: string | null;
}

/** Nonce nuevo para una peticion: 128 bits aleatorios en base64. */
export function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

function originOf(url: string | null | undefined): string | null {
  try {
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
}

export function buildCsp({ nonce, isDev, apiUrl }: CspOptions): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    // Los navegadores que no entienden 'strict-dynamic' usan esta lista.
    "https://accounts.google.com/gsi/client",
    ...(isDev ? ["'unsafe-eval'", "https://va.vercel-scripts.com"] : []),
  ];

  const connectSrc = isDev
    ? ["'self'", "https:", "http://localhost:*", "http://127.0.0.1:*"]
    : ["'self'", originOf(apiUrl), "https://accounts.google.com/gsi/"].filter(Boolean);

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
    // El boton y la ventana de "Continuar con Google" se cargan en un iframe suyo.
    "frame-src https://accounts.google.com/gsi/",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${connectSrc.join(" ")}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}
