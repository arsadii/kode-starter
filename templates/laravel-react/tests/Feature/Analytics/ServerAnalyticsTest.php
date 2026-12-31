<?php

namespace Tests\Feature\Analytics;

use App\Analytics\AnalyticsProvider;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Fortify\Features;
use PostHog\Laravel\Facades\PostHog;
use Tests\TestCase;

class ServerAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_captures_server_events(): void
    {
        $this->skipUnlessFortifyHas(Features::registration());

        $fake = PostHog::fake();

        $this->post(route('register.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertRedirect(route('dashboard', absolute: false));

        $user = User::query()->where('email', 'test@example.com')->firstOrFail();

        $fake->assertCaptured('user_registered', function (array $message) use ($user) {
            return $message['distinctId'] === (string) $user->id
                && $message['properties']['provider'] === 'email';
        });
        $fake->assertCaptured('user_logged_in', fn (array $message) => $message['distinctId'] === (string) $user->id);
    }

    public function test_login_captures_server_event(): void
    {
        $fake = PostHog::fake();
        $user = User::factory()->create();

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ])->assertRedirect(route('dashboard', absolute: false));

        $fake->assertCaptured('user_logged_in', function (array $message) use ($user) {
            return $message['distinctId'] === (string) $user->id
                && $message['properties']['guard'] === 'web'
                && $message['properties']['remember'] === false;
        });
    }

    public function test_logout_captures_server_event(): void
    {
        $fake = PostHog::fake();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('logout'))
            ->assertRedirect(route('home'));

        $fake->assertCaptured('user_logged_out', function (array $message) use ($user) {
            return $message['distinctId'] === (string) $user->id
                && $message['properties']['guard'] === 'web';
        });
    }

    public function test_new_google_user_captures_registration_and_login(): void
    {
        config(['services.google.client_id' => 'client-123']);
        Http::fake([
            'https://oauth2.googleapis.com/tokeninfo*' => Http::response([
                'aud' => 'client-123',
                'iss' => 'https://accounts.google.com',
                'exp' => (string) (time() + 3600),
                'email_verified' => 'true',
                'email' => 'google@example.com',
                'name' => 'Google User',
            ]),
        ]);
        $fake = PostHog::fake();

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertRedirect(route('dashboard', absolute: false));

        $user = User::query()->where('email', 'google@example.com')->firstOrFail();

        $fake->assertCaptured('user_registered', function (array $message) use ($user) {
            return $message['distinctId'] === (string) $user->id
                && $message['properties']['provider'] === 'google';
        });
        $fake->assertCaptured('user_logged_in', fn (array $message) => $message['distinctId'] === (string) $user->id);
    }

    public function test_existing_google_user_only_captures_login(): void
    {
        config(['services.google.client_id' => 'client-123']);
        Http::fake([
            'https://oauth2.googleapis.com/tokeninfo*' => Http::response([
                'aud' => 'client-123',
                'iss' => 'https://accounts.google.com',
                'exp' => (string) (time() + 3600),
                'email_verified' => 'true',
                'email' => 'google@example.com',
                'name' => 'Google User',
            ]),
        ]);
        $user = User::factory()->create(['email' => 'google@example.com']);
        $fake = PostHog::fake();

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertRedirect(route('dashboard', absolute: false));

        $fake->assertNotCaptured('user_registered');
        $fake->assertCaptured('user_logged_in', fn (array $message) => $message['distinctId'] === (string) $user->id);
    }

    public function test_provider_can_identify_a_user_and_capture_a_custom_event(): void
    {
        $fake = PostHog::fake();
        $analytics = app(AnalyticsProvider::class);

        $analytics->identify('account-123', ['plan' => 'pro']);
        $analytics->capture('checkout_completed', ['items' => 2], 'account-123');

        $fake->assertIdentified(function (array $message) {
            return $message['distinctId'] === 'account-123'
                && $message['properties'] === ['plan' => 'pro'];
        });
        $fake->assertCaptured('checkout_completed', function (array $message) {
            return $message['distinctId'] === 'account-123'
                && $message['properties']['items'] === 2;
        });
    }
}
