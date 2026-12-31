<?php

namespace App\Providers;

use App\Analytics\AnalyticsProvider;
use App\Analytics\PostHogAnalyticsProvider;
use App\Listeners\TrackAuthAnalytics;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(AnalyticsProvider::class, PostHogAnalyticsProvider::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureAnalytics();
    }

    /**
     * Register the server-side analytics event listeners.
     */
    protected function configureAnalytics(): void
    {
        Event::listen(Registered::class, [TrackAuthAnalytics::class, 'handleRegistered']);
        Event::listen(Login::class, [TrackAuthAnalytics::class, 'handleLogin']);
        Event::listen(Logout::class, [TrackAuthAnalytics::class, 'handleLogout']);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
