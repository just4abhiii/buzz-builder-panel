# Architecture

- Keep the multi-theme panel as an isolated, presentation-only module under `src/components/panel/` and `src/pages/themes/`; only the route shell may connect it to the app so existing RussianSMM pages and behavior remain unchanged.
