export const posthogConfig = {
  token: process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN,
  host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
} as const

export const isPostHogConfigured = Boolean(posthogConfig.token)
