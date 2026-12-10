# russian smm panel

Build a fully functional SMM Panel web application with a modern UI and complete backend logic. The panel must support multiple provider API key integration and dynamic pricing with profit markup. The architecture should be scalable, secure, and ready for production. Include these core capabilities:

1. **Authentication & User Management**
- User registration with email verification and secure login.
- Role management (Admin, Reseller, User).
- Password reset and 2FA option.

2. **Wallet & Payments**
- Wallet system where users can add funds.
- Integration with multiple payment gateways (PayPal, Stripe, UPI, Crypto).
- Transaction history, deposit and withdrawal logs.
- Auto processing and confirmations.

3. **Provider API System**
- Admin panel to add/remove multiple provider APIs easily.
- Standard API mapping UI: domain, API key, protocol, endpoint, parameters.
- API key test button to check provider balance and status.
- Provider priority system (order routing based on price & availability).
- Real-time API request logging & error reporting.
- Ability to switch or update provider keys without downtime.

4. **Services & Prices**
- Auto import of services via provider APIs.
- Admin UI to edit service details and set markup % or custom price per service.
- Category page (Instagram, YouTube, TikTok, Telegram etc).
- Search & filter service list on UI.

5. **Order System (Instant + Drip-Feed)**
- Users place orders with link/username, quantity.
- Drip-feed feature: accept total quantity, cycles (run size), interval settings (minutes/hours/days) and schedule orders to run automatically until full quantity delivered (drip-feed logic). :contentReference[oaicite:1]{index=1}
- Order queue scheduler in backend to process drip-feed jobs.
- Real-time order status: Pending, In Progress, Sleeping (drip waiting), Completed, Partial, Failed.
- Auto retry logic & fallback to next provider when primary fails.

6. **Reseller / API Access**
- Generate API key for users to resell services.
- API documentation auto generated (OpenAPI/Swagger).
- Tracking for reseller orders & profits.

7. **Dashboard & Analytics**
- User dashboard showing balance, orders, spending, earnings.
- Admin dashboard with sales report, daily stats, API logs.
- Charts for revenue, order volume, drip feed progress.

8. **UI/UX Requirements**
- Clean, responsive frontend like best SMM panels (DripFeedPanel, YoYoMedia). :contentReference[oaicite:2]{index=2}
- Live search, filters, pagination.
- Color theme: modern blue & white with highlighted call-to-action buttons.
- Notifications: UI toast messages & email alerts.

9. **Security**
- Input validation, CSRF protection, secure password hashing.
- API rate limiting & provider key encryption.
- Admin role restrictions & audit logs.

10. **Notification & Support**
- Email & dashboard notifications for order updates and payment confirmations.
- Support ticket system.

11. **Deployment**
- Ready for deployment on Linux/Node/PHP hosting with Docker support.
- Include database schema (MySQL/PostgreSQL) and install scripts.

Please output the full codebase (frontend, backend, database, docs) with modular, clean structure so it’s immediately deployable and future-proof for real SMM reselling business.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://buzz-builder-panel.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5f32be0b-f372-441b-90f3-6e2977e01353).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
