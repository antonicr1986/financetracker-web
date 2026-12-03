import type { NextConfig } from "next";
import packageJson from "./package.json";

/**
 * Cabeceras de seguridad en todas las respuestas. Salen del informe de OWASP
 * ZAP (job dast del CI). HSTS no hace falta: ya la pone Vercel. La
 * Content-Security-Policy no va aqui: lleva un nonce distinto en cada peticion
 * y la pone src/proxy.ts (ver src/lib/csp.ts).
 */
const securityHeaders = [
  // Anti-clickjacking para navegadores antiguos (los nuevos usan frame-ancestors).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // same-origin-allow-popups y no same-origin: la ventana de Google tiene que
  // poder devolver la cuenta elegida a esta pagina.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  // Sin cabecera "X-Powered-By: Next.js": no revela la tecnologia del servidor
  // (alerta 10037 de OWASP ZAP).
  poweredByHeader: false,
  // Version de la web, la de package.json: cada pestana la lleva desde que se
  // cargo y el cliente la envia a la API (X-Client-Version). Se sube solo antes
  // de activar un cambio que rompa versiones antiguas.
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
