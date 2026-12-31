<?php

// Server-side PostHog configuration. The remaining package defaults (delivery
// tuning, feature flags, exception capture) are merged in by the package.
// The token and host fall back to the VITE_* values so one project token
// configures both browser and server analytics.
return [
    'enabled' => env('POSTHOG_ENABLED', true),
    'project_token' => env('POSTHOG_PROJECT_TOKEN') ?: env('VITE_POSTHOG_PROJECT_TOKEN'),
    'host' => env('POSTHOG_HOST') ?: env('VITE_POSTHOG_HOST') ?: 'https://us.i.posthog.com',
];
