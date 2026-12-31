<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class GoogleController extends Controller
{
    /**
     * Handle a Google Identity Services credential submission.
     */
    public function store(Request $request): RedirectResponse
    {
        $clientId = config('services.google.client_id');

        if (! is_string($clientId) || $clientId === '') {
            return $this->fail('Google sign-in is not configured.');
        }

        $credential = $request->string('credential')->toString();

        if ($credential === '') {
            return $this->fail('Google sign-in failed. Please try again.');
        }

        try {
            $response = Http::timeout(5)->get('https://oauth2.googleapis.com/tokeninfo', [
                'id_token' => $credential,
            ]);
        } catch (\Throwable) {
            return $this->fail('Could not reach Google. Please try again.');
        }

        if (! $response->successful()) {
            return $this->fail('Google sign-in failed. Please try again.');
        }

        $payload = $response->json();

        if (! is_array($payload)) {
            return $this->fail('Google sign-in failed. Please try again.');
        }

        $audience = $payload['aud'] ?? null;
        $issuer = $payload['iss'] ?? null;
        $expires = $payload['exp'] ?? null;
        $emailVerified = $payload['email_verified'] ?? null;
        $email = $payload['email'] ?? null;

        $issuerValid = in_array($issuer, ['accounts.google.com', 'https://accounts.google.com'], true);
        $emailVerifiedValid = $emailVerified === true || $emailVerified === 'true';

        if (
            $audience !== $clientId
            || ! $issuerValid
            || ! is_numeric($expires)
            || (int) $expires <= time()
            || ! $emailVerifiedValid
            || ! is_string($email)
            || $email === ''
        ) {
            return $this->fail('Google sign-in failed. Please try again.');
        }

        $user = User::query()->where('email', $email)->first();
        $registered = false;

        if ($user === null) {
            $user = User::query()->create([
                'name' => is_string($payload['name'] ?? null) && $payload['name'] !== ''
                    ? $payload['name']
                    : Str::before($email, '@'),
                'email' => $email,
                'password' => Str::random(64),
                'provider' => 'google',
                'avatar_url' => is_string($payload['picture'] ?? null) ? $payload['picture'] : null,
                'email_verified_at' => now(),
            ]);
            $registered = true;
        } else {
            $updates = [];

            if ($user->email_verified_at === null) {
                $updates['email_verified_at'] = now();
            }

            if (($user->avatar_url === null || $user->avatar_url === '') && is_string($payload['picture'] ?? null)) {
                $updates['avatar_url'] = $payload['picture'];
            }

            if ($updates !== []) {
                $user->forceFill($updates)->save();
            }
        }

        if ($registered) {
            event(new Registered($user));
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Redirect back with a user-facing Google sign-in error.
     */
    private function fail(string $message): RedirectResponse
    {
        throw ValidationException::withMessages([
            'credential' => $message,
        ]);
    }
}
