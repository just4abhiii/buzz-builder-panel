# Architecture

- Email diagnosis uses a dedicated admin-validated Edge Function with server-only AI Gateway streaming and redacted input; recommendations never send emails or change settings.

- Keep the multi-theme panel as an isolated, presentation-only module under `src/components/panel/` and `src/pages/themes/`; only the route shell may connect it to the app so existing RussianSMM pages and behavior remain unchanged.
- Keep theme-specific page compositions and document-scoped styles in the panel module, reusing existing authentication screens rather than duplicating sign-in logic.

- Theme activity sections must reuse account-scoped data hooks and must not invent public counts or customer reviews, so presentation never misrepresents panel data.

- Reference-based themes share only presentational catalogue/account sections; each theme owns its page composition, and auth shells wrap the existing login/register pages only for their selected themes. This preserves auth and avoids duplicating workflows.
