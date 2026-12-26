# NOVA Commerce: Full-stack portfolio project (development build)

React 19 + Vite + TypeScript + Tailwind v4 frontend, Express + TypeScript API, MongoDB/Mongoose, JWT HTTP-only cookies, Razorpay test-mode scaffold.

## Architecture
- `frontend/src/main.tsx`: routed storefront, auth, cart, checkout, order tracking, admin.
- `backend/src/server.ts`: REST handlers, validations and authorization.
- `backend/src/models/index.ts`: User, Product, Category, Cart, Order, Payment, Coupon, Review, Address Mongoose models.
- `backend/src/services/checkout.ts`: authoritative price calculation; cart snapshot and stock checks.
- `backend/src/middleware/security.ts`: authenticated identity fetched from database and backend role enforcement.
- MongoDB Atlas must be a replica set; transactional checkout requires it.

## Get running (Windows PowerShell)
1. Install Node 22+ and create a MongoDB Atlas database; permit your development IP in Atlas network access.
2. In `backend`: `Copy-Item .env.example .env`; fill `MONGODB_URI` and a long random `JWT_SECRET`.
3. `cd backend; npm install; npm run dev`
4. In another terminal: `cd frontend; npm install; npm run dev`
5. Open `http://localhost:5173`. Frontend Vite proxy targets backend at `localhost:4000`.
6. Register a customer account. An existing user must be given the `SUPER_ADMIN` role **out of band**, using a trusted database administrator; never create an open public super-admin endpoint. An authenticated super admin can then use the API to delegate roles.
7. Add products through `/admin`; product images can be public HTTPS image links. Database starts empty by design.

## Payment setup
Enter `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` in backend `.env`. In the Razorpay dashboard use TEST keys, auto-capture and subscribe to `payment.captured`. Configure webhook to `https://YOUR-RENDER-URL/api/payments/webhook`. Verification checks HMAC plus provider-reported captured status when the frontend calls `/verify`. The webhook uses raw body HMAC verification. **Do not take live payments with this development build.** Reconciliation, replay protection, retry management and stock reservation timing require additional hardening.

## Deployment outline
1. Create GitHub repository, commit project (never `.env`).
2. Configure MongoDB Atlas URI for Render network access, strong account password and minimum privileges.
3. On Render, create Node web service with root directory `backend`, build `npm ci && npm run build`, start `npm start`. Configure all backend environment variables and `CLIENT_URL` to your Vercel domain.
4. On Vercel, import same repo, set root directory `frontend`, build `npm run build`, output `dist`, `VITE_API_URL=https://YOUR-RENDER-URL/api`.
5. Configure SPA rewrite to `index.html` in Vercel if deep links return 404. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET for the admin upload API.
6. Test sign-up/login, CRUD, inventory, checkout and Razorpay test payments end-to-end with actual services and inspect webhook logs.

## Important scope limits
This is an **incomplete development implementation**, not a production-ready store. No automated test suite is configured, no real external services or payment credentials are supplied, and no runtime end-to-end validation has occurred. Cloudinary image upload UI (an API endpoint is provided), email-based password reset, refunds, admin role editor UI, category editor UI, newsletter backend, coupon full management, cancellations and payment reconciliation are not complete. All prices shown use a *demonstration* 5% tax rate and ₹79 shipping below ₹999; replace these with applicable tax/shipping rules. The admin dashboard is basic and lacks granular system settings. Security hardening needed includes CSRF measures for cookie auth with cross-site deployments, webhook replay discipline, order expiry, logout token revocation, stronger field-validation and audits. Do not launch publicly or collect real customer/payment information without these changes.

## Documentation
- https://vite.dev/guide/
- https://tailwindcss.com/docs/installation/using-vite
- https://razorpay.com/docs/developer-tools/integrations/standard-checkout
- https://www.mongodb.com/docs/manual/core/transactions/
