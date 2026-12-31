import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import {
    captureAnalyticsPageView,
    identifyAnalyticsUser,
    isAnalyticsConfigured,
    resetAnalyticsUser,
} from '@/lib/analytics';

type TrackerUser = {
    id: number | string;
    email?: string | null;
    name?: string | null;
};

type AnalyticsPage = {
    url: string;
    props: Record<string, unknown>;
};

function syncAnalytics(page: AnalyticsPage) {
    if (!isAnalyticsConfigured || typeof window === 'undefined') return;

    captureAnalyticsPageView(new URL(page.url, window.location.origin).href);

    const auth = page.props.auth as { user?: TrackerUser | null } | undefined;

    if (auth?.user) {
        identifyAnalyticsUser({
            id: String(auth.user.id),
            email: auth.user.email,
            name: auth.user.name,
        });
    } else {
        resetAnalyticsUser();
    }
}

export default function AnalyticsTracker({
    initialPage,
}: {
    initialPage: AnalyticsPage;
}) {
    useEffect(() => {
        if (!isAnalyticsConfigured) return;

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
