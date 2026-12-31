// Configuration for the active analytics provider. Update this file and the
// provider adapter when replacing PostHog with another tool.
export const analyticsConfig = {
  token: process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN,
  host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
} as const

export const isAnalyticsConfigured = Boolean(analyticsConfig.token)
