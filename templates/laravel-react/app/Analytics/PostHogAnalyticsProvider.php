<?php

namespace App\Analytics;

use PostHog\Laravel\Facades\PostHog;

final class PostHogAnalyticsProvider implements AnalyticsProvider
{
    public function enabled(): bool
    {
        return PostHog::enabled();
    }

    public function capture(string $event, array $properties = [], ?string $distinctId = null): void
    {
        if (! $this->enabled()) {
            return;
        }

        PostHog::capture($event, $properties, $distinctId);
    }

    public function identify(string $distinctId, array $properties = []): void
    {
        if (! $this->enabled()) {
            return;
        }

        PostHog::identify([
            'distinctId' => $distinctId,
            'properties' => $properties,
        ]);
    }
}
