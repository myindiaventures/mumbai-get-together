# Mumbai Get Together

Mumbai Get Together is an events site with a React client and an Express/MongoDB API. The client saves booking details to the API, then redirects the customer to the hosted payment product configured in `VITE_PAYMENT_PRODUCT_URL`.

After creating the product, configure its successful-payment redirect to the deployed client URL ending in `/payment/return`. That page shows the attendee thank-you message and WhatsApp community link.

The API records booking submissions as `awaiting_payment`; it does not process or verify transactions from the hosted product page.
