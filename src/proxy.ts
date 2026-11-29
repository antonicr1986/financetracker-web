import { NextResponse, type NextRequest } from "next/server";
import { buildCsp, createNonce } from "@/lib/csp";

/**
 * CSP con un nonce nuevo en cada peticion (ver lib/csp.ts). Next.js lee el
 * nonce de la cabecera Content-Security-Policy de la peticion y se lo pone a
 * sus propios scripts; x-nonce es para los nuestros (el script del tema).
 * Por eso las paginas se generan en cada peticion y no en el build.
 */
export function proxy(request: NextRequest) {
  const nonce = createNonce();
  const csp = buildCsp({
    nonce,
    isDev: process.env.NODE_ENV !== "production",
    apiUrl: process.env.NEXT_PUBLIC_API_URL,
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Todo menos los ficheros estaticos, que no ejecutan nada.
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      // Ni los prefetch de next/link: no se pintan, no necesitan nonce.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
