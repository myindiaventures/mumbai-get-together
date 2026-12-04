# React + Vite

## API configuration

Set `VITE_API_BASE_URL` in `.env` to the backend API base, including `/api/v1`. Local development defaults to `http://localhost:5000/api/v1`; see `.env.example`. For Vercel, set `VITE_API_BASE_URL` in the frontend project's Environment Variables to the deployed backend URL and redeploy so Vite includes it in the client build.

The event flow uses `GET /event`, `GET /event/:eventId`, and `POST /booking`. The client submits attendee details, then navigates to `/booking/<bookingId>` to fetch and display the confirmed ticket and QR code. Razorpay Payment Button IDs may still be returned with event data, but the client ignores them.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
