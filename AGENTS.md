# Architecture

- Keep the multi-theme panel as an isolated, presentation-only module under `src/components/panel/` and `src/pages/themes/`; only the route shell may connect it to the app so existing RussianSMM pages and behavior remain unchanged.
- Keep theme-specific page compositions and document-scoped styles in the panel module, reusing existing authentication screens rather than duplicating sign-in logic.
