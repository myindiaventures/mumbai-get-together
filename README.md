# Mumbai Get Together

Mumbai Get Together is an events site with a React client and an Express/MongoDB API. Each event stores its Razorpay Payment Button ID in `razorpayPaymentButtonId`; the client creates a pending booking before checkout and launches the button configured on that event.

Configure the button's successful-payment redirect to `/event/<eventId>/q?success=true` on the deployed client. That route marks the existing booking paid and redirects to `/booking/<bookingId>`, where the ticket is fetched from the API and rendered with a QR code and WhatsApp community link.

The API creates bookings as `awaiting_payment`. The success return route marks them `paid` based on Razorpay's redirect; this API does not cryptographically verify the transaction.
