# Mumbai Get Together API

## Configuration

Copy `.env.example` to `.env` and set the MongoDB connection string, host and port. The API stores event booking details; hosted payments are completed on the configured external product page and are not processed or verified by this API.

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

`occupation` must be `Working Professional`, `Student`, or `Both`. `region` is free text. `dob` must be a valid `YYYY-MM-DD` date and cannot be in the future. The response returns `data.bookingId`; the client saves the attendee name for the hosted payment return screen, then sends the customer to the external payment product.

The booking status remains `awaiting_payment`. This API does not receive a payment callback and does not verify payment status.

## Booking administration routes

`GET /api/v1/booking?page=1&limit=25` returns bookings newest first. `limit` is capped at 100. Optional filters: `eventId` and `status`. `GET /api/v1/booking/:bookingId` returns one booking by its public booking ID.

- `DELETE /api/v1/booking/:bookingId` deletes one booking by its public booking ID.
- `DELETE /api/v1/booking` deletes all booking records and returns the number deleted.

## Event API

Events are managed through `GET /api/v1/event` and the existing event endpoints. The booking response includes event title, date, time, venue, location and current price for client display.
