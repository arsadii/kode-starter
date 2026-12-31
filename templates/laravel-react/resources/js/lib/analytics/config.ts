// Configuration for the active analytics provider. Update this file and the
// provider adapter when replacing PostHog with another tool.
export const analyticsConfig = {
    token: import.meta.env.VITE_POSTHOG_PROJECT_TOKEN,
    host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
};

export const isAnalyticsConfigured = Boolean(analyticsConfig.token);
