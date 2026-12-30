import { createInertiaApp } from '@inertiajs/react';
import { PostHogProvider } from '@posthog/react';
import posthog from 'posthog-js';
import PostHogAnalytics from '@/components/posthog-analytics';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import DashboardLayout from '@/layouts/dashboard-layout';
import MarketingLayout from '@/layouts/marketing-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { initPostHog, isPostHogConfigured } from '@/lib/posthog';

const appName = import.meta.env.VITE_APP_NAME || 'Kode';

initPostHog();

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'home':
            case name === 'pricing':
            case name === 'design-system':
                return MarketingLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [DashboardLayout, SettingsLayout];
            case name === 'dashboard':
            case name.startsWith('dashboard/'):
                return DashboardLayout;
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app, { page }) {
        const content = (
            <TooltipProvider>
                {isPostHogConfigured ? (
                    <PostHogAnalytics initialPage={page} />
                ) : null}
                {app}
                <Toaster />
            </TooltipProvider>
        );

        return isPostHogConfigured ? (
            <PostHogProvider client={posthog}>{content}</PostHogProvider>
        ) : (
            content
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
