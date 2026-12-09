# Separate multi-theme panel UI

## What I’ll build
- Add the uploaded Orbit panel as a new, isolated UI experience with six genuinely different themes: Buzz Builder, Pulse Neon, Orbit Clean, Hype Brutal, Royal Gold, and Reelz Sunset.
- Add a visual theme gallery at `/themes` and live theme previews at `/demo/:theme`, including home, login/register presentation, dashboard, new order, add funds, and order-history screens from the uploaded code.
- Add a theme switcher so users can move between designs. On the public domain, selecting a theme opens `<theme>.russiansmmpanel.com`; on localhost/preview it opens the local demo route.
- Detect those theme subdomains and render only the new panel UI there.

## Safety boundaries
- Existing RussianSMM pages, components, design tokens, authentication, orders, wallet, API, and database behavior remain unchanged.
- The only existing application file changed will be the route shell needed to register the separate experience.
- No backend or database changes. The uploaded package’s sample orders, balances, and service data remain presentation-only and will be identified as demo content.

## Technical work
- Adapt the uploaded TanStack route to the existing React Router setup.
- Adapt its theme variables to the project’s Tailwind v3 color format without modifying the current RussianSMM tokens.
- Add small tests for valid/invalid theme and subdomain resolution.

## Verification
- Check the app build and run the theme-routing tests.
- Exercise theme selection, home/dashboard navigation, and representative themes in the browser.
- Smoke-test the existing RussianSMM landing and order routes to confirm they are unchanged.
