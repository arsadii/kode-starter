# 06: Dashboard shell and mocked overview

**What to build:** An authenticated dashboard shell with Kode navigation, header, breadcrumbs, user menu, an isolated mock item store/provider, and a populated overview page replacing the placeholder dashboard.

**Blocked by:** 01 (Adopt Base UI across the existing app), 02 (Public design-system catalog), 04 (Allow unverified users into the app)

**Status:** ready-for-agent

- [ ] `/dashboard` requires authentication only and renders the new dashboard shell with the Kode brand, sidebar, collapsible icon state, mobile sheet behavior, header with sidebar trigger, breadcrumbs, theme toggle, and the existing user menu (showing Google avatar when present).
- [ ] Sidebar navigation includes Overview (active state) and Settings, plus a Back to site link; Items navigation is added with item routes in ticket 07. Stock Laravel repository/documentation links are removed.
- [ ] A mock data boundary is introduced: deterministic seeded fixture items, a pure reducer, and a React provider wrapping the dashboard layout. State persists across Inertia client-side navigation and resets on a full page reload; no backend models, migrations, tables, or item endpoints are created.
- [ ] The shell visibly notes that dashboard data is mocked and resets on reload.
- [ ] The overview replaces the placeholder page with KPI cards, a responsive chart, a recent-items list driven by the mock store, and quick actions that lead to item flows delivered in ticket 07.
- [ ] Empty/loading states are handled where content can be absent; no dead links or placeholder boxes remain once ticket 07 lands.
- [ ] Feature tests cover guest redirect, verified and unverified access, and expected Inertia component rendering for `/dashboard`.
- [ ] Type checking, production build, and Laravel tests pass; manual responsive and light/dark check of the shell and overview succeeds.
