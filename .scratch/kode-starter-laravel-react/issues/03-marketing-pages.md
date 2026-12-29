# 03: Marketing home and pricing pages

**What to build:** Replace the stock Laravel welcome page with a Kode-branded public marketing site: a home page and a pricing page sharing a responsive marketing layout with auth-aware navigation.

**Blocked by:** 01 (Adopt Base UI across the existing app), 02 (Public design-system catalog)

**Status:** ready-for-agent

- [ ] `/` is a public Kode marketing home page adapted from the Kode reference: hero, supporting sections, calls to action, and no CMS dependency.
- [ ] `/pricing` is a public pricing page with tier cards, a monthly/annual toggle that updates displayed prices and billing period, FAQ, and calls to action.
- [ ] Both pages share a marketing layout: Kode logo/wordmark, navigation links to home, pricing, and design system, theme toggle, footer, and a mobile sheet navigation menu.
- [ ] Header actions are auth-aware: signed-in visitors see Dashboard; guests see Log in and Get started.
- [ ] The stock Laravel welcome page, artwork, logo, and repository/documentation footer links are removed from these pages; branding and default app name reflect Kode.
- [ ] Feature tests verify guests and authenticated users can render both pages and see the expected Inertia components; type checking, production build, and the Laravel test suite pass.
- [ ] Manual responsive check confirms the marketing pages and mobile navigation work in light and dark mode.
