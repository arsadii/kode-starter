<?php

namespace App\Analytics;

interface AnalyticsProvider
{
    public function enabled(): bool;

    /**
     * @param  array<string, mixed>  $properties
     */
    public function capture(string $event, array $properties = [], ?string $distinctId = null): void;

    /**
     * @param  array<string, mixed>  $properties
     */
    public function identify(string $distinctId, array $properties = []): void;
}
