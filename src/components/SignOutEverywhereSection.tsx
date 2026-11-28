"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { revokeAllSessions } from "@/lib/api/client";
import { useT } from "@/lib/i18n/useT";
import { useApiErrorMessage } from "@/lib/i18n/useApiError";
import { useIsDemoAccount } from "@/lib/useSession";

/**
 * "Cerrar sesion en todos los dispositivos": invalida todos los tokens de la
 * cuenta, tambien el de aqui, y vuelve al login. Con la cuenta demo no se
 * ofrece: la comparten todos los visitantes y la API lo rechaza (demo_account).
 */
export default function SignOutEverywhereSection() {
    const router = useRouter();
    const t = useT();
    const describeError = useApiErrorMessage();
    const [isRevoking, setIsRevoking] = useState(false);
    const [revokeError, setRevokeError] = useState<string | null>(null);
    const isDemo = useIsDemoAccount();

    async function handleSignOutEverywhere() {
        if (!window.confirm(t("settings.signOutEverywhereConfirm"))) return;

        setIsRevoking(true);
        setRevokeError(null);

        try {
            await revokeAllSessions();
            router.push("/login");
        } catch (err) {
            setRevokeError(describeError(err, "settings.signOutEverywhereFailed"));
            setIsRevoking(false);
        }
    }

    if (isDemo) {
        return (
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    {t("settings.signOutEverywhereDemo")}
                </p>
            </section>
        );
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                {t("settings.signOutEverywhereHelp")}
            </p>

            {revokeError && (
                <div role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                    {revokeError}
                </div>
            )}

            <button
                onClick={handleSignOutEverywhere}
                disabled={isRevoking}
                className="mt-4 w-full rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-rose-700 dark:hover:bg-rose-600"
            >
                {isRevoking ? t("settings.signingOutEverywhere") : t("settings.signOutEverywhere")}
            </button>
        </section>
    );
}
