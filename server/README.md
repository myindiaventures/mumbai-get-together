# Mumbai Get Together API

## Configuration

Copy `.env.example` to `.env` and set the MongoDB URI, server host/port, Razorpay API key ID, and Razorpay API key secret. Configure a separate `RAZORPAY_WEBHOOK_SECRET` in both the environment and the Razorpay Dashboard webhook settings. Keep `.env` private. The checkout key ID is returned by the order endpoint for the client; never expose the API secret.

Live-key order creation is disabled outside production. Use Razorpay test credentials for local development and Vercel preview deployments; only the production deployment accepts live keys.

Install and start the API from this directory with `npm install` and `npm run dev` (or `npm start`).

## Booking and payment flow

1. Create a pending booking with `POST /api/v1/booking`:

```json
{
  "eventId": "<eventId from GET /api/v1/event>",
  "name": "Asha Mehta",
  "email": "asha@example.com",
  "contact": "9876543210",
  "dob": "1998-04-21",
  "region": "Andheri West",
  "occupation": "Working Professional"
}
```

`occupation` must be `Working Professional`, `Student`, or `Both`. `region` is free text. `dob` must be a valid `YYYY-MM-DD` date and cannot be in the future. The response returns `data.bookingId`.

2. Create the payment order with `POST /api/v1/payment/order`:

```json
{ "bookingId": "<bookingId from step 1>" }
```

The server loads the event price from MongoDB and creates the Razorpay order in paise; the client must not submit or choose the charge amount. The response includes `keyId`, `bookingId`, and the Razorpay `order` fields for Checkout.

3. After Checkout succeeds, verify it with `POST /api/v1/payment/verify` using the three fields returned by Razorpay Checkout:

```json
{
  "razorpay_order_id": "<order id>",
  "razorpay_payment_id": "<payment id>",
  "razorpay_signature": "<checkout signature>"
}
```

The server matches the order to its saved booking, validates the HMAC signature, then checks the payment with Razorpay. A booking is confirmed only after the payment is captured. A `202` response means payment is not captured yet; poll `GET /api/v1/booking/:bookingId` for status or let the webhook update it.

## Webhooks

Register `POST /api/v1/payment/webhook` in the Razorpay Dashboard and subscribe to `payment.captured` and `payment.failed`. Use the separate webhook secret in `RAZORPAY_WEBHOOK_SECRET`. The API validates the signature against the raw request bytes and processes events idempotently.

## Event API

Events are managed through `GET /api/v1/event` and the existing event endpoints. The booking payment amount is based on the event's `discountedPrice` in rupees.
