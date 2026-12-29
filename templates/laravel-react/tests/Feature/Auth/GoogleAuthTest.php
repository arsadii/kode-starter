<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    private function fakeGoogle(array $payload, int $status = 200): void
    {
        Http::fake([
            'https://oauth2.googleapis.com/tokeninfo*' => Http::response($payload, $status),
        ]);
    }

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'aud' => 'client-123',
            'iss' => 'https://accounts.google.com',
            'exp' => (string) (time() + 3600),
            'email_verified' => 'true',
            'email' => 'google@example.com',
            'name' => 'Google User',
            'picture' => 'https://example.com/avatar.png',
        ], $overrides);
    }

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.google.client_id' => 'client-123']);
    }

    public function test_new_google_user_is_created_and_logged_in(): void
    {
        $this->fakeGoogle($this->validPayload());

        $response = $this->post(route('auth.google'), ['credential' => 'token']);

        $response->assertRedirect(route('dashboard', absolute: false));
        $this->assertAuthenticated();

        $user = User::query()->where('email', 'google@example.com')->firstOrFail();
        $this->assertSame('Google User', $user->name);
        $this->assertSame('google', $user->provider);
        $this->assertNotNull($user->email_verified_at);
        $this->assertSame('https://example.com/avatar.png', $user->avatar_url);
        $this->assertNotEmpty($user->password);
    }

    public function test_existing_user_is_logged_in_and_backfilled(): void
    {
        $existing = User::factory()->unverified()->create([
            'email' => 'google@example.com',
            'password' => 'secret-password',
            'provider' => null,
            'avatar_url' => null,
        ]);

        $this->fakeGoogle($this->validPayload());

        $response = $this->post(route('auth.google'), ['credential' => 'token']);

        $response->assertRedirect(route('dashboard', absolute: false));
        $this->assertAuthenticatedAs($existing);

        $existing->refresh();
        $this->assertNotNull($existing->email_verified_at);
        $this->assertSame('https://example.com/avatar.png', $existing->avatar_url);
        $this->assertNull($existing->provider);
        $this->assertTrue(Hash::check('secret-password', $existing->password));
    }

    public function test_redirects_to_intended_url(): void
    {
        $this->fakeGoogle($this->validPayload());
        $this->withSession(['url.intended' => route('items.index', absolute: false)]);

        $response = $this->post(route('auth.google'), ['credential' => 'token']);

        $response->assertRedirect(route('items.index', absolute: false));
    }

    public function test_rejects_wrong_audience(): void
    {
        $this->fakeGoogle($this->validPayload(['aud' => 'other-client']));

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
    }

    public function test_rejects_wrong_issuer(): void
    {
        $this->fakeGoogle($this->validPayload(['iss' => 'https://evil.example.com']));

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
    }

    public function test_rejects_expired_token(): void
    {
        $this->fakeGoogle($this->validPayload(['exp' => (string) (time() - 60)]));

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
    }

    public function test_rejects_unverified_email(): void
    {
        $this->fakeGoogle($this->validPayload(['email_verified' => 'false']));

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
    }

    public function test_rejects_missing_email(): void
    {
        $this->fakeGoogle($this->validPayload(['email' => '']));

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
    }

    public function test_handles_failed_google_response(): void
    {
        $this->fakeGoogle([], 400);

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
    }

    public function test_handles_missing_credential(): void
    {
        $this->post(route('auth.google'), [])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
    }

    public function test_handles_missing_client_id(): void
    {
        config(['services.google.client_id' => null]);

        $this->post(route('auth.google'), ['credential' => 'token'])
            ->assertSessionHasErrors('credential');
        $this->assertGuest();
        Http::assertNothingSent();
    }

    public function test_callback_is_throttled(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->post(route('auth.google'), []);
        }

        $this->post(route('auth.google'), [])->assertTooManyRequests();
    }
}
