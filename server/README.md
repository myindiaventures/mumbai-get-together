# Mumbai Get Together API

## Configuration

Copy `.env.example` to `.env` and set the MongoDB connection string, host and port. Free events create confirmed bookings immediately. Paid events create bookings awaiting payment.

Install and start the API from this directory with `npm install` and `npm run dev` (or `npm start`).

## Booking API

Create a booking with `POST /api/v1/booking`:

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

`name`, `email`, and `contact` are required. Additional registration fields depend on the event's registration rules. The API generates and returns `data.bookingId`, and the ticket page displays the QR ticket immediately. Paid-event bookings remain awaiting payment until a payment is recorded. Organisers manually verify the emailed Razorpay receipt at entry.

For paid events, `POST /api/v1/booking/:bookingId/confirm` accepts a `razorpayPaymentId` and verifies the captured transaction with Razorpay before marking the booking paid. Configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` for this fallback.

## Razorpay payment tracking

Optional backend payment tracking is available through the webhook URL `https://<backend-host>/api/v1/webhooks/razorpay` and `payment.captured` event. Set the webhook secret to match `RAZORPAY_WEBHOOK_SECRET` in the backend environment. Use the dashboard mode corresponding to the payment button. The booking and ticket page can be viewed immediately, including while payment verification is pending.

The shared Payment Button does not provide a booking-specific order reference, so webhook matching requires a single pending booking with matching email, mobile number, total payment amount and payment time. Customers keep their emailed payment receipt for manual verification. The booking page displays the same Razorpay button while payment is pending and instructs customers who have already paid to avoid paying again.

Set the button's post-payment redirect URL to `https://<frontend-host>/event/<eventId>/q` or `https://<frontend-host>/payment/return` to return customers directly to their booking page.

## Booking administration routes

`GET /api/v1/booking?page=1&limit=25` returns bookings newest first. `limit` is capped at 100. Optional filters: `eventId` and `status`. `GET /api/v1/booking/:bookingId` returns one booking by its public booking ID.

- `DELETE /api/v1/booking/:bookingId` deletes one booking by its public booking ID.
- `DELETE /api/v1/booking` deletes all booking records and returns the number deleted.

## Event API

Events are managed through `GET /api/v1/event` and the existing event endpoints. The booking response includes event title, date, time, venue, location and current price for client display.

For an event with `isPaid: true`, provide `razorpayPaymentButtonId` from the Razorpay dashboard. The optional `processingFee` is in rupees and is added to the discounted price when displaying and validating the payable amount. For example, a discounted price of 599 and a processing fee of 15 produce a total of 614 rupees (61400 paise in the payment record).

Update an event with `PATCH /api/v1/event/:eventId`. Include only the event fields you want to change. For a known payment price correction, include `updatePendingPaymentAmounts: true` to update existing paid-event bookings awaiting payment in the same transaction. Confirmed and paid bookings retain their original payment amounts.
