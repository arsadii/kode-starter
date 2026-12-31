import { PostHogProvider } from '@posthog/react';
import posthog from 'posthog-js';
import type { ReactNode } from 'react';
import { analyticsConfig, isAnalyticsConfigured } from '@/lib/analytics/config';
import type { AnalyticsProvider } from '@/lib/analytics/types';

let initialized = false;

function initialize() {
    if (initialized || typeof window === 'undefined' || !analyticsConfig.token)
        return;

    posthog.init(analyticsConfig.token, {
        api_host: analyticsConfig.host,
        defaults: '2026-08-30',
        capture_pageview: false,
        person_profiles: 'identified_only',
        session_recording: {
            maskAllInputs: true,
        },
    });
    initialized = true;
}

export const analyticsProvider: AnalyticsProvider = {
    enabled: isAnalyticsConfigured,
    init: initialize,
    pageview(url) {
        if (!isAnalyticsConfigured) return;
        initialize();
        posthog.capture('$pageview', { $current_url: url });
    },
    identify(user) {
        if (!isAnalyticsConfigured) return;
        initialize();
        posthog.identify(user.id, {
            email: user.email ?? undefined,
            name: user.name ?? undefined,
        });
    },
    reset() {
        if (!isAnalyticsConfigured) return;
        initialize();
        posthog.reset();
    },
    capture(event, properties) {
        if (!isAnalyticsConfigured) return;
        initialize();
        posthog.capture(event, properties);
    },
};

export function PostHogAnalyticsProvider({
    children,
}: {
    children: ReactNode;
}) {
    if (!isAnalyticsConfigured) return <>{children}</>;

    return <PostHogProvider client={posthog}>{children}</PostHogProvider>;
}
