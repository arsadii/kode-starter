# 02: Public design-system catalog

**What to build:** Ship the missing Base UI primitives and supporting libraries, then deliver a public `/design-system` page reproducing the Kode catalog with all eight sections and section navigation.

**Blocked by:** 01 (Adopt Base UI across the existing app)

**Status:** ready-for-agent

- [ ] Missing base-nova primitives are available on Base UI: accordion, alert-dialog, button-group, calendar, chart, combobox, command, drawer, empty, field, hover-card, input-group, pagination, popover, progress, radio-group, slider, switch, table, tabs, and textarea.
- [ ] Supporting libraries needed by the catalog and later dashboard are installed and wired: charts, table state, form validation, command palette, and date picker.
- [ ] `/design-system` is a public Inertia page using the marketing layout, with hero (badge, title, description, actions), counts for categories and primitives, section navigation, and the eight categories in order: Foundations, Actions, Forms, Data display, Feedback, Layout, Navigation, Overlays.
- [ ] Foundations documents the shipped visual language: color tokens, typography, radius, elevation, and iconography, including light and dark behavior.
- [ ] Each remaining section demonstrates the shipped components and states interactively where the Kode reference does — for example actions, input/select/checkbox/radio/switch/slider/validation states, tables/cards/avatars/charts, alerts/toasts/skeletons/empty states, layout samples, tabs/breadcrumbs/pagination/accordions, and dialogs/sheets/popovers/command palette.
- [ ] All examples use Base UI conventions and Inertia navigation; no Next.js, Clerk, Payload, or Radix references remain.
- [ ] Feature test asserts guests receive a successful response for `/design-system`; type checking and production build pass; manual browser check shows no console errors and all interactions work in light and dark mode.
