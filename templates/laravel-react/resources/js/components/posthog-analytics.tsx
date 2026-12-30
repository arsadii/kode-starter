import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import {
    capturePostHogPageView,
    identifyPostHogUser,
    isPostHogConfigured,
    resetPostHogUser,
} from '@/lib/posthog';

type AnalyticsUser = {
    id: number;
    email?: string | null;
    name?: string | null;
};

type AnalyticsPage = {
    url: string;
    props: Record<string, unknown>;
};

function syncAnalytics(page: AnalyticsPage) {
    if (!isPostHogConfigured || typeof window === 'undefined') return;

    capturePostHogPageView(new URL(page.url, window.location.origin).href);

    const auth = page.props.auth as { user?: AnalyticsUser | null } | undefined;

    if (auth?.user) {
        identifyPostHogUser(auth.user);
    } else {
        resetPostHogUser();
    }
}

export default function PostHogAnalytics({
    initialPage,
}: {
    initialPage: AnalyticsPage;
}) {
    useEffect(() => {
        if (!isPostHogConfigured) return;

        syncAnalytics(initialPage);

        const removeNavigateListener = router.on('navigate', (event) => {
            syncAnalytics(event.detail.page as unknown as AnalyticsPage);
        });
        const removeClientVisitListener = router.on('clientVisit', (event) => {
            syncAnalytics(event.detail.page as unknown as AnalyticsPage);
        });

        return () => {
            removeNavigateListener();
            removeClientVisitListener();
        };
    }, [initialPage]);

    return null;
}
