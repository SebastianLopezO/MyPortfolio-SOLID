import {afterEach, describe, expect, it, vi} from "vitest";
import {analyticsOptedOut, scheduleAnalytics} from "@/lib/analytics";

describe("analytics", () => {
    afterEach(() => {
        vi.useRealTimers();
        document.head.innerHTML = "";
        delete window.dataLayer;
        Object.defineProperty(navigator, "doNotTrack", {value: null, configurable: true});
        Object.defineProperty(navigator, "globalPrivacyControl", {value: undefined, configurable: true});
    });

    it("does not load GTM when Do Not Track or Global Privacy Control is active", () => {
        vi.useFakeTimers();
        Object.defineProperty(navigator, "doNotTrack", {value: "1", configurable: true});
        expect(analyticsOptedOut()).toBe(true);
        scheduleAnalytics();
        window.dispatchEvent(new Event("pointerdown"));
        vi.advanceTimersByTime(10_000);
        expect(document.head.querySelector('script[src*="googletagmanager.com"]')).toBeNull();
        expect(window.dataLayer).toBeUndefined();

        Object.defineProperty(navigator, "doNotTrack", {value: null, configurable: true});
        Object.defineProperty(navigator, "globalPrivacyControl", {value: true, configurable: true});
        expect(analyticsOptedOut()).toBe(true);
        scheduleAnalytics();
        window.dispatchEvent(new Event("keydown"));
        expect(document.head.querySelector('script[src*="googletagmanager.com"]')).toBeNull();
    });

    it("pushes Consent Mode v2 default-denied before loading GTM", () => {
        scheduleAnalytics();
        window.dispatchEvent(new Event("pointerdown"));
        const script = document.head.querySelector<HTMLScriptElement>('script[src*="googletagmanager.com"]');
        expect(script).not.toBeNull();
        expect(window.dataLayer?.length).toBeGreaterThanOrEqual(2);
        const first = window.dataLayer![0] as ArrayLike<unknown>;
        expect(Array.from(first).slice(0, 2)).toEqual(["consent", "default"]);
        expect(first[2]).toEqual({
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied",
            analytics_storage: "denied",
        });
    });
});
