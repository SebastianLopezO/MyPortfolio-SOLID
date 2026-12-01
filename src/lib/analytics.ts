const GTM_ID = "GTM-KQTK5XZH";
const INTERACTIONS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
const FALLBACK_DELAY = 8000;

declare global {
    interface Window {
        dataLayer?: unknown[];
    }
    interface Navigator {
        globalPrivacyControl?: boolean;
    }
}

/** Honors browser Do Not Track and Global Privacy Control signals before touching third-party analytics. */
export const analyticsOptedOut = () =>
    typeof navigator !== "undefined"
    && (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true);

function gtag(..._args: unknown[]) {
    // GTM's Consent Mode parser inspects Arguments objects pushed onto dataLayer, not plain arrays.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
}

export function scheduleAnalytics() {
    if (analyticsOptedOut()) return;
    let loaded = false;

    const load = () => {
        if (loaded) return;
        loaded = true;
        for (const event of INTERACTIONS) window.removeEventListener(event, load);
        window.dataLayer = window.dataLayer ?? [];
        // Consent Mode v2 default-denied: prevents tracking cookies (_ga) without explicit consent or an external CMP.
        gtag("consent", "default", {
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied",
            analytics_storage: "denied",
        });
        window.dataLayer.push({"gtm.start": Date.now(), event: "gtm.js"});
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
        document.head.appendChild(script);
    };

    for (const event of INTERACTIONS) window.addEventListener(event, load, {once: true, passive: true});
    window.setTimeout(() => {
        if ("requestIdleCallback" in window) window.requestIdleCallback(load);
        else load();
    }, FALLBACK_DELAY);
}
