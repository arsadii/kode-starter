<?php

namespace App\Listeners;

use App\Analytics\AnalyticsProvider;
use App\Models\User;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\Registered;
use Illuminate\Contracts\Auth\Authenticatable;

final class TrackAuthAnalytics
{
    public function __construct(private readonly AnalyticsProvider $analytics) {}

    public function handleRegistered(Registered $event): void
    {
        $properties = [];

        if ($event->user instanceof User) {
            $properties['provider'] = $event->user->provider ?: 'email';
        }

        $this->analytics->capture('user_registered', $properties, $this->distinctId($event->user));
    }

    public function handleLogin(Login $event): void
    {
        $this->analytics->capture('user_logged_in', [
            'guard' => $event->guard,
            'remember' => $event->remember,
        ], $this->distinctId($event->user));
    }

    public function handleLogout(Logout $event): void
    {
        $this->analytics->capture('user_logged_out', [
            'guard' => $event->guard,
        ], $this->distinctId($event->user));
    }

    private function distinctId(mixed $user): ?string
    {
        if (! $user instanceof Authenticatable) {
            return null;
        }

        $identifier = $user->getAuthIdentifier();

        return is_scalar($identifier) && (string) $identifier !== '' ? (string) $identifier : null;
    }
}
