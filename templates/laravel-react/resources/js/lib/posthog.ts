import posthog from 'posthog-js';

const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN;
const host = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';

export const isPostHogConfigured = Boolean(token);

const IDENTIFIED_USER_KEY = 'kode:posthog-identified-user';

let initialized = false;
let lastPageviewUrl: string | null = null;

function getStorage(): Storage | null {
    if (typeof window === 'undefined') return null;

    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

export function initPostHog() {
    if (initialized || typeof window === 'undefined' || !token) return;

    posthog.init(token, {
        api_host: host,
        defaults: '2026-08-30',
        capture_pageview: false,
        person_profiles: 'identified_only',
        session_recording: {
            maskAllInputs: true,
        },
    });
    initialized = true;
}

export function capturePostHogPageView(url: string) {
    if (!isPostHogConfigured || typeof window === 'undefined') return;

    initPostHog();

    if (lastPageviewUrl === url) return;
    lastPageviewUrl = url;

    posthog.capture('$pageview', { $current_url: url });
}

export function getIdentifiedPostHogUser(): string | null {
    return getStorage()?.getItem(IDENTIFIED_USER_KEY) ?? null;
}

export function identifyPostHogUser(user: {
    id: number | string;
    email?: string | null;
    name?: string | null;
}) {
    if (!isPostHogConfigured) return;

    const id = String(user.id);

    if (getIdentifiedPostHogUser() === id) return;

    initPostHog();

    posthog.identify(id, {
        email: user.email ?? undefined,
        name: user.name ?? undefined,
    });
    getStorage()?.setItem(IDENTIFIED_USER_KEY, id);
}

export function resetPostHogUser() {
    if (!isPostHogConfigured || !getIdentifiedPostHogUser()) return;

    initPostHog();

    posthog.reset();
    getStorage()?.removeItem(IDENTIFIED_USER_KEY);
}
