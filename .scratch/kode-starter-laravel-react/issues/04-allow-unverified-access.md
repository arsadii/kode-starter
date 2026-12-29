# 04: Allow unverified users into the app

**What to build:** Signed-in users whose email is not verified can use the dashboard and settings without hitting the verification wall, while guests remain protected and the verification feature stays available for users who choose it.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Dashboard and settings routes require authentication only; an authenticated user with an unverified email receives a successful response for the dashboard and for profile, security, and appearance settings (and for item routes once they exist).
- [ ] Guests requesting dashboard or settings routes are still redirected to login.
- [ ] A newly registered user is redirected to the dashboard and can use it without being forced to verify first.
- [ ] Verification routes, notice, resend, and signed verification links remain available and continue to work; existing verification tests pass.
- [ ] Security-sensitive operations keep their existing protections: password confirmation for security settings and 2FA/passkey management rules are unchanged.
- [ ] Tests cover unverified dashboard access, unverified settings access, guest redirects, and successful registration landing on the dashboard; the full Laravel test suite passes.
