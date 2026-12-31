import { isAnalyticsConfigured } from '@/lib/analytics/config';
import {
    analyticsProvider,
    PostHogAnalyticsProvider,
} from '@/lib/analytics/posthog';
import type {
    AnalyticsEventProperties,
    AnalyticsUser,
} from '@/lib/analytics/types';

export { isAnalyticsConfigured };
export { PostHogAnalyticsProvider as AnalyticsProvider };
export type { AnalyticsUser } from '@/lib/analytics/types';

const IDENTIFIED_USER_KEY = 'kode:analytics-identified-user';

let lastPageviewUrl: string | null = null;

function getStorage(): Storage | null {
    if (typeof window === 'undefined') return null;

    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

function getIdentifiedUser(): string | null {
    return getStorage()?.getItem(IDENTIFIED_USER_KEY) ?? null;
}

function ensureAnalytics(): boolean {
    if (!analyticsProvider.enabled) return false;
    analyticsProvider.init();
    return true;
}

export function initAnalytics() {
    if (analyticsProvider.enabled) analyticsProvider.init();
}

export function captureAnalyticsPageView(url: string) {
    if (!ensureAnalytics()) return;

    if (lastPageviewUrl === url) return;
    lastPageviewUrl = url;

    analyticsProvider.pageview(url);
}

export function identifyAnalyticsUser(user: AnalyticsUser) {
    if (!ensureAnalytics()) return;

    const id = String(user.id);
    if (getIdentifiedUser() === id) return;

    analyticsProvider.identify({ ...user, id });
    getStorage()?.setItem(IDENTIFIED_USER_KEY, id);
}

export function resetAnalyticsUser() {
    if (!getIdentifiedUser()) return;
    if (!ensureAnalytics()) return;

    analyticsProvider.reset();
    getStorage()?.removeItem(IDENTIFIED_USER_KEY);
}

export function captureAnalyticsEvent(
    event: string,
    properties?: AnalyticsEventProperties,
) {
    if (!ensureAnalytics()) return;

    analyticsProvider.capture(event, properties);
}
