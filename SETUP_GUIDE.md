# Deploy HungryHub with Razorpay Test Mode

Use Node 22 or newer and PostgreSQL. The browser, Express API and database run as separate services. The current checkout accepts Razorpay test keys and cash on delivery.

## 1. Configure the backend

In the existing HungryHub Render web service, select the GitHub repository and branch `main`. Use root directory `backend`, build command `npm ci`, start command `npm run start:render`, and health check path `/api/ready`. The start command runs the migration against the existing database and starts Express only after it succeeds. For a new, empty database, initialize it once as described below. Add these environment variables privately.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Your PostgreSQL connection string. For Neon, use the connection string from your project with TLS enabled. |
| `JWT_SECRET` | A new private random string. Generate one with the command below. |
| `FRONTEND_ORIGIN` | Your exact Vercel origin, e.g. `https://hungry-hub-online-food-ordering-sys.vercel.app`, without a trailing slash. |
| `RAZORPAY_KEY_ID` | The key ID beginning with `rzp_test_` from your Razorpay Test Mode dashboard. |
| `RAZORPAY_KEY_SECRET` | The secret generated with that test key. |
| `RAZORPAY_WEBHOOK_SECRET` | A separate random value you also enter when creating the webhook. |

Generate independent values for the JWT and webhook secrets. Earlier versions tracked a backend environment file. Rotate the old database credentials and JWT secret before connecting a public deployment.

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

For local development, copy `backend/.env.example` to `backend/.env`, fill in the values, and set `FRONTEND_ORIGIN=http://localhost:3000`.

## 2. Apply the database changes

From `backend`, run `npm ci` first. Point `DATABASE_URL` at the intended database.

| Database | Command | Effect |
| --- | --- | --- |
| New, empty database | `npm run db:setup` | Initializes tables, sample restaurants, dishes and coupons, then applies migrations. |
| Existing HungryHub database | `npm run db:migrate` | Adds checkout, payment and delivery fields in a transaction. Existing orders are retained. |

Deploy the frontend from this revision before restarting Render. It serves the generated sample dish images under `/menu/`. The backend migration then points each matching sample dish at its own image and preserves photos supplied by staff.

Run the migration before routing traffic to the upgraded API. If an older database has emails differing only by case, reconcile those accounts before retrying the migration. Existing records marked paid by the old demo checkout are historical data without Razorpay capture evidence. Use a fresh staging database for your first end-to-end test.

## 3. Provide accounts for the four portals

Choose **Customer**, **Kitchen staff**, **Delivery partner**, or **Administrator** in the account dialog for either sign in or sign up. Existing accounts use their current email and password in their assigned portal.

Customers can register directly with a delivery address. Business signup requires a one-time invitation. From `backend`, run the relevant command against the intended database and share the printed code privately with the recipient.

```sh
npm run account:invite -- staff kitchen@example.com 1
npm run account:invite -- driver rider@example.com
npm run account:invite -- admin admin@example.com
```

Each code expires after 48 hours and applies to one email and role. For kitchen staff, replace `1` with the assigned restaurant ID. The recipient supplies their kitchen position, delivery city and vehicle details, or administration team on the corresponding form. Operators can also continue to provision accounts directly with `npm run account:create`.

## 4. Enable Razorpay Checkout and webhooks

1. Open the Razorpay dashboard in **Test Mode**. Generate a test key pair for Render and enable automatic capture.
2. Add the HTTPS webhook `https://YOUR-RENDER-HOST/api/payments/webhook`. Subscribe to `payment.captured`. Use the same webhook secret as Render.
3. On Render choose **Manual Deploy → Deploy latest commit**. Confirm the deployed commit matches GitHub and open `https://YOUR-RENDER-HOST/api/ready`. Expect HTTP 200 with `{"status":"ready","checkoutApiVersion":1}`. A 404 here means this release is missing at that URL. A 503 means the API started but could not read the required database schema. Check the Render deploy logs, database connection and migration result. The older `/api/health` endpoint only checks whether Express is running. Readiness does not contact Razorpay or validate its keys.
4. In Vercel set the root directory to `HungryHub-Online-Food-Ordering-System--main`, choose Vite, use `npm run build` and output `dist`. Set `VITE_API_URL=https://YOUR-RENDER-HOST/api`, then rebuild. The frontend receives the public Razorpay key ID during checkout.
5. In a browser, sign up, add a dish, enter an address in the restaurant’s city and choose **Razorpay · Test mode**. Use Razorpay’s published test payment details. The receipt displays the HungryHub order number and the delivery-truck animation after capture.
6. Try closing the payment window. The same checkout can be resumed after a refresh in that tab. If a payment was submitted, use **Check order status**. A signed capture webhook can confirm the order while the customer is away.
7. In separate browser profiles, sign in as staff and rider. Advance the kitchen order through preparing, cooking and packed, then hand it over. Complete delivery with the code displayed to the ordering customer. A cash order should be pending until the rider collects payment and confirms handover.

The account dashboard supplies test methods and determines which payment options are available. A captured test payment appears in Test Mode and moves no real funds. Live keys require a separate release decision.

- [Razorpay Standard Checkout and test payments](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/)
- [Razorpay webhook configuration and validation](https://razorpay.com/docs/webhooks/validate-test/)
- [Order confirmation animation reference](https://codingstella.com/how-to-create-order-confirm-animation-using-html-css-and-js/)

## Local development and verification

Start the API with `npm start` from `backend`. In the Vite directory run `npm ci` and `npm run dev`. The default local API URL is `http://localhost:4000/api`.

From `backend`, set `TEST_DATABASE_URL` to a disposable PostgreSQL database and run `npm test`. The suite creates and drops its own temporary schema and replaces the external gateway with a test fixture. From the Vite directory, run `npm run lint` and `npm run build`.

### Password recovery

Sign-up and password reset accept passwords of eight or more characters, up to bcrypt's 72-byte limit. Customers and business accounts receive a private backup code on their first sign-in with the updated form, or immediately after registration. Save it in a password manager. Choose **Forgot password?** to enter the account email, code, and new password. A successful reset uses the code once and signs out existing sessions.

For optional email delivery, configure `RESEND_API_KEY` and `PASSWORD_RESET_FROM` privately on the backend. Use a sender verified by Resend. Redeploy the backend to enable **Email me a code**. Email codes expire after 15 minutes.

For an existing user who cannot sign in and has no saved code, the operator can verify the account holder through a trusted channel and run `npm run account:recovery -- account@example.com` from the configured backend in a private interactive terminal. Give the temporary code only to the verified account holder. It expires after 15 minutes.
