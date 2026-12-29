# 07: Dashboard items — list, detail, and CRUD

**What to build:** The full mocked items experience inside the dashboard shell: a searchable, filterable, sortable, paginated table; an item detail page; and create/edit/delete flows backed by the in-memory item provider.

**Blocked by:** 06 (Dashboard shell and mocked overview)

**Status:** ready-for-agent

- [ ] `/dashboard/items` and `/dashboard/items/{id}` require authentication only; guests are redirected to login and unverified users have access.
- [ ] The items list renders the seeded items with text search, at least two meaningful filters, sortable columns, and pagination; changing search/filters resets pagination appropriately.
- [ ] An empty state with a clear-filters action appears when no items match, without errors or a blank page.
- [ ] The detail page shows the selected item's fields and actions; an unknown item id renders a not-found state with a way back to the list instead of an error.
- [ ] Creating and editing items happen in dialogs with schema-based validation, inline field errors, submit disabled while processing, success toast, and form reset/cancel behavior.
- [ ] Deleting an item requires a confirmation dialog; confirming removes it from list/detail with success feedback, cancelling changes nothing.
- [ ] All item changes flow through the existing mock reducer/provider, persist while navigating within the dashboard, and reset on a full page reload; no backend persistence is added.
- [ ] The sidebar gains an Items entry with active state for both list and detail, and breadcrumbs reflect the current page.
- [ ] Feature tests cover route access, guest redirects, and unknown item handling; Vitest unit tests cover reducer create/update/delete, lookup, and schema validation.
- [ ] Type checking, production build, Laravel tests, and Vitest pass; manual responsive and light/dark check succeeds.
