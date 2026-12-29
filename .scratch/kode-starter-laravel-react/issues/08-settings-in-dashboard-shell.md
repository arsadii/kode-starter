# 08: Settings inside the dashboard shell

**What to build:** The real Profile, Security, and Appearance settings are restyled into the dashboard shell with dashboard-style tabs, linked from the dashboard sidebar, and remain fully functional without any mock duplicates.

**Blocked by:** 04 (Allow unverified users into the app), 06 (Dashboard shell and mocked overview)

**Status:** ready-for-agent

- [ ] The existing settings URLs for profile, security, and appearance keep working, remain authentication-only (unverified allowed), and now render inside the dashboard shell with tabs for Profile, Security, and Appearance and clear active states.
- [ ] The dashboard sidebar Settings entry and the user menu Settings entry lead to the profile settings tab.
- [ ] Profile update, account deletion confirmation, security password update, 2FA setup/confirm/disable and recovery codes, passkey registration/confirmation/removal, and appearance switching all continue to work and pass their existing tests.
- [ ] No mock profile form, mock notification preferences, or duplicate settings pages are introduced; the existing real forms are reused.
- [ ] Settings layout is usable on mobile and consistent in light and dark mode with the dashboard shell.
- [ ] Feature tests cover settings rendering inside the shell for verified and unverified users, and the full Laravel test suite passes; type checking and production build pass.
