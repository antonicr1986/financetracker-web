import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@/test/pageMocks";
import SignOutEverywhereSection from "./SignOutEverywhereSection";
import { ApiError, revokeAllSessions, setUser } from "@/lib/api/client";
import { es } from "@/lib/i18n/messages";
import { setLocale } from "@/lib/i18n/locale";
import { DEMO_EMAIL } from "@/lib/useSession";

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, revokeAllSessions: vi.fn() };
});

beforeEach(() => {
  setLocale("es");
  vi.mocked(revokeAllSessions).mockReset();
  vi.spyOn(window, "confirm").mockReturnValue(true);
});

describe("SignOutEverywhereSection", () => {
  it("hides the button for the demo account and explains why", () => {
    setUser({ id: 1, name: "Usuario demo", email: DEMO_EMAIL });

    render(<SignOutEverywhereSection />);

    expect(screen.queryByRole("button", { name: es["settings.signOutEverywhere"] })).not.toBeInTheDocument();
    expect(screen.getByText(es["settings.signOutEverywhereDemo"])).toBeInTheDocument();
  });

  it("keeps the button for any other account", () => {
    setUser({ id: 2, name: "Ana", email: "ana@test.com" });

    render(<SignOutEverywhereSection />);

    expect(screen.getByRole("button", { name: es["settings.signOutEverywhere"] })).toBeInTheDocument();
  });

  it("explains the demo case if the API refuses with demo_account", async () => {
    // Por ejemplo, una sesion guardada sin el correo: el boton se ve y la API decide.
    setUser({ id: 1, name: "Usuario demo", email: "" });
    vi.mocked(revokeAllSessions).mockRejectedValue(new ApiError("network_error", 403, "demo_account"));
    render(<SignOutEverywhereSection />);

    await userEvent.setup().click(screen.getByRole("button", { name: es["settings.signOutEverywhere"] }));

    expect(await screen.findByRole("alert")).toHaveTextContent(es["apiError.demo_account"]);
  });
});
