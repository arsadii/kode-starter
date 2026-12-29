# 05: Manual Google sign-in

**What to build:** Optional "Continue with Google" sign-in on the login and register pages, implemented manually with Google Identity Services on the client and server-side Google ID-token verification, ending in a normal authenticated session.

**Blocked by:** 01 (Adopt Base UI across the existing app)

**Status:** ready-for-agent

- [ ] A single optional Google client ID environment setting feeds backend configuration and is shared with the frontend as an Inertia page prop; `.env.example` documents it as empty.
- [ ] When no client ID is configured, login and register render no Google button, and the callback endpoint returns a clear user-facing error rather than a server error or authentication.
- [ ] When configured, login and register show a Google Identity Services button with an accessible label and loading/disabled state, separated from the email form by "or continue with email"; a failed attempt shows a visible error on the page.
- [ ] The callback is a throttled web route accepting a Google credential; the server verifies it against Google's tokeninfo endpoint with a timeout and treats network/HTTP failures as friendly errors, never a 500.
- [ ] Verification requires a successful response, an audience equal to the configured client ID, an accepted Google issuer, an unexpired token, `email_verified` true, and a non-empty email; each failing condition redirects back with an error and leaves the visitor unauthenticated.
- [ ] Users are looked up by email. A new user is created with a random unguessable password, provider `google`, verified email timestamp, and the Google picture as avatar URL. An existing user is logged in, has their email marked verified if needed, gets an avatar if missing, and keeps their existing password and provider.
- [ ] On success the user is logged in for the session with remember enabled, the session is regenerated, and the user is redirected to the intended URL or dashboard.
- [ ] Schema adds nullable `provider` and `avatar_url` columns on users; the model and shared user type expose them; the user menu/avatar shows the avatar URL when present and falls back to initials.
- [ ] Feature tests using a faked Google HTTP client cover: new user creation and login/redirect, existing user login and backfill, provider only set for new Google users, wrong audience, wrong issuer, expired token, unverified email, missing email, failed Google response, missing credential, and missing client ID.
- [ ] Type checking, production build, and Laravel tests pass; manual check confirms the Google button renders and initiates sign-in when a client ID is present.
