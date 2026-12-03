# React + Vite

## API configuration

Set `VITE_API_BASE_URL` in `.env` to the backend API base, including `/api/v1`. Local development defaults to `http://localhost:5000/api/v1`; see `.env.example`. For Vercel, set `VITE_API_BASE_URL` in the frontend project's Environment Variables to the deployed backend URL and redeploy so Vite includes it in the client build.

The event flow uses `GET /event`, `GET /event/:eventId`, and `POST /booking`. Each event stores its Razorpay Payment Button ID in `razorpayPaymentButtonId`. On form submission the client creates a booking, saves the backend booking ID locally, stays on the event page, and launches that event's Razorpay button. Configure the button's successful-payment redirect to `/event/<eventId>/q?success=true` in the Razorpay dashboard. That route marks the booking paid and redirects to `/booking/<bookingId>`, where the client fetches the booking and renders its QR ticket and WhatsApp link.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
