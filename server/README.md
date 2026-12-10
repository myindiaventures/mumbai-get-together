# Mumbai Get Together API

## Configuration

Copy `.env.example` to `.env` and set the MongoDB connection string, host and port. The client submits attendee details to create a confirmed booking and then opens its ticket page.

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

`name`, `email`, and `contact` are required. `occupation`, `region`, and `dob` are optional; when provided, occupation must be `Working Professional`, `Student`, or `Both`, region is free text, and dob must be a valid `YYYY-MM-DD` date that is not in the future. The API generates and returns `data.bookingId` and creates the booking with status `confirmed`. The ticket page fetches the booking by this ID before rendering the QR code.

`POST /api/v1/booking/:bookingId/confirm` remains available to mark a booking `paid` for legacy payment flows.

## Booking administration routes

`GET /api/v1/booking?page=1&limit=25` returns bookings newest first. `limit` is capped at 100. Optional filters: `eventId` and `status`. `GET /api/v1/booking/:bookingId` returns one booking by its public booking ID.

- `DELETE /api/v1/booking/:bookingId` deletes one booking by its public booking ID.
- `DELETE /api/v1/booking` deletes all booking records and returns the number deleted.

## Event API

Events are managed through `GET /api/v1/event` and the existing event endpoints. The booking response includes event title, date, time, venue, location and current price for client display.

When creating an event, `razorpayPaymentButtonId` may be included with the `pl_...` Payment Button ID copied from the Razorpay dashboard. The frontend currently ignores this value.
