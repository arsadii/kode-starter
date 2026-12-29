# 01: Adopt Base UI across the existing app

**What to build:** All existing UI primitives move from Radix to Base UI using base-nova conventions, and Kode design tokens are applied, so the current app (welcome, auth, 2FA/passkey, settings, sidebar/header) runs on Base UI alone with no behavioral regressions. This is the foundation for the catalog, marketing pages, and dashboard.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Base UI is installed and configured for the project; every `@radix-ui/*` dependency and import is gone; the shadcn configuration uses the base-nova style.
- [ ] All existing UI primitives are rebuilt on Base UI with base-nova conventions and composition through Base UI's `render` prop; no `asChild` composition remains.
- [ ] Every existing call site of legacy composition is migrated, covering sidebar navigation (collapsible icon mode, mobile sheet, cookie persistence), dropdown menus, dialogs, sheets, tooltips, select, navigation menu, checkbox, toggle groups, breadcrumbs, avatar, alert, inputs, and labels.
- [ ] Kode semantic tokens are applied: color/background/card/popover/primary/secondary/muted/accent/destructive/border/input/ring/sidebar/chart tokens, Kode radius scale, and light/dark definitions. Instrument Sans remains the sans-serif font.
- [ ] Existing auth screens (login with passkey entry, register, forgot/reset password, verify email, confirm password, 2FA challenge), settings screens (profile, security including 2FA and passkey management, appearance), sidebar/header, and user menu retain their behavior.
- [ ] Existing Pest test suite passes; type checking, production build, formatting/lint checks, and static analysis pass.
- [ ] A manual visual pass of the affected screens in light and dark mode shows no broken layouts or missing interaction states.
