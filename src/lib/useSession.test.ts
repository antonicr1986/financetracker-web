import { describe, expect, it } from "vitest";
import { DEMO_EMAIL, accountHasPassword, isDemoAccount } from "./useSession";

describe("accountHasPassword", () => {
  it("is false only when the API says so", () => {
    expect(accountHasPassword(JSON.stringify({ id: 1, hasPassword: false }))).toBe(false);
    expect(accountHasPassword(JSON.stringify({ id: 1, hasPassword: true }))).toBe(true);
  });

  it("assumes a password when the data is missing or unreadable", () => {
    expect(accountHasPassword(JSON.stringify({ id: 1 }))).toBe(true);
    expect(accountHasPassword(null)).toBe(true);
    expect(accountHasPassword("no-es-json")).toBe(true);
  });
});

describe("isDemoAccount", () => {
  it("recognises the shared demo account", () => {
    expect(isDemoAccount(JSON.stringify({ id: 1, email: DEMO_EMAIL }))).toBe(true);
  });

  it("is false for any other account or without a readable session", () => {
    expect(isDemoAccount(JSON.stringify({ id: 2, email: "ana@test.com" }))).toBe(false);
    expect(isDemoAccount(null)).toBe(false);
    expect(isDemoAccount("no-es-json")).toBe(false);
  });
});
