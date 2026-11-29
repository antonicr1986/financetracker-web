import { describe, expect, it } from "vitest";
import { buildCsp, createNonce } from "./csp";

const API = "https://financetracker-api.example.net";

/** Fuentes de una directiva: "script-src 'self' x" -> ["'self'", "x"]. */
function directive(csp: string, name: string): string[] {
  const found = csp.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name} `));
  return found ? found.split(/\s+/).slice(1) : [];
}

describe("buildCsp in production", () => {
  const csp = buildCsp({ nonce: "abc123", isDev: false, apiUrl: `${API}/` });

  it("only runs scripts that carry this request's nonce, never inline ones", () => {
    const scripts = directive(csp, "script-src");

    expect(scripts).toContain("'nonce-abc123'");
    expect(scripts).toContain("'strict-dynamic'");
    expect(scripts).not.toContain("'unsafe-inline'");
    expect(scripts).not.toContain("'unsafe-eval'");
  });

  it("only connects to the site itself, the API and Google", () => {
    expect(directive(csp, "connect-src")).toEqual(["'self'", API, "https://accounts.google.com/gsi/"]);
  });

  it("keeps the anti-clickjacking and plugin rules", () => {
    expect(directive(csp, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(csp, "object-src")).toEqual(["'none'"]);
    expect(directive(csp, "base-uri")).toEqual(["'self'"]);
  });
});

describe("buildCsp in development", () => {
  const csp = buildCsp({ nonce: "abc123", isDev: true, apiUrl: null });

  it("allows eval for hot reload", () => {
    expect(directive(csp, "script-src")).toContain("'unsafe-eval'");
  });

  it("allows any https API and localhost, which can be changed in Settings", () => {
    expect(directive(csp, "connect-src")).toEqual(expect.arrayContaining(["https:", "http://localhost:*"]));
  });
});

describe("createNonce", () => {
  it("is different for every request and safe to put in a header", () => {
    const first = createNonce();

    expect(first).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    expect(createNonce()).not.toBe(first);
  });
});
