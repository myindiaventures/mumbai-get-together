# Mumbai Get Together API

## Configuration

Copy `.env.example` to `.env` and set the MongoDB connection string, host and port. The client creates a booking before opening Razorpay checkout. After Razorpay redirects to the event success route, the client calls the booking confirmation route to mark it paid. The API does not independently verify the Razorpay transaction.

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

`occupation` must be `Working Professional`, `Student`, or `Both`. `region` is free text. `dob` must be a valid `YYYY-MM-DD` date and cannot be in the future. The API generates and returns `data.bookingId`; the client keeps that ID locally while payment is pending. The ticket page fetches the booking by this ID before rendering the QR code.

Bookings created through this endpoint start as `awaiting_payment`. `POST /api/v1/booking/:bookingId/confirm` marks a booking `paid` when the frontend receives the configured success redirect. This is a redirect-based assumption, not a verified Razorpay payment callback.

## Booking administration routes

`GET /api/v1/booking?page=1&limit=25` returns bookings newest first. `limit` is capped at 100. Optional filters: `eventId` and `status`. `GET /api/v1/booking/:bookingId` returns one booking by its public booking ID.

- `DELETE /api/v1/booking/:bookingId` deletes one booking by its public booking ID.
- `DELETE /api/v1/booking` deletes all booking records and returns the number deleted.

## Event API

Events are managed through `GET /api/v1/event` and the existing event endpoints. The booking response includes event title, date, time, venue, location and current price for client display.

When creating an event, include `razorpayPaymentButtonId` with the `pl_...` Payment Button ID copied from the Razorpay dashboard. The event page loads the button configured on that event.
