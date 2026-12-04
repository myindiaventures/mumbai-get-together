# Mumbai Get Together

Mumbai Get Together is an events site with a React client and an Express/MongoDB API. The client submits attendee details to the API and opens the confirmed booking ticket with its QR code. Razorpay Payment Button IDs may still be present in event data, but the frontend does not load or launch them.

After submitting the booking form, the client navigates to `/booking/<bookingId>`, where the ticket is fetched from the API and rendered with a QR code and WhatsApp community link.
