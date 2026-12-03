import express from 'express';
import cors from 'cors';

// db connection
import { connectDB } from "./config/mongodb.config.js";

// router registration
import defaultRouter from "./router/default.router.js";
import eventRouter from './router/event.router.js';
import bookingRouter from './router/booking.router.js';
import paymentRouter from './router/payment.router.js';

const app = express();

app.use(cors());
// Razorpay signs the exact raw request bytes for webhooks. Keep this parser before express.json().
app.use('/api/v1/payment/webhook', express.raw({ type: 'application/json', limit: '100kb' }));
app.use(express.json({ limit: '20kb' }));

app.use(async (req, res, next) => {
    try {
        await connectDB();
        console.log(`✔️ Database connected.`);
        next();
    } catch (error) {
        next(error);
    }
}) 

app.use('/api/v1', defaultRouter);
app.use('/api/v1', eventRouter);
app.use('/api/v1', bookingRouter);
app.use('/api/v1', paymentRouter);

app.use((error, req, res, next) => {
    console.error('Request failed:', error?.message || error);
    res.status(error.status || 500).json({
        success: false,
        message: error.status === 413 ? 'Request body is too large.' : 'Internal server error.'
    });
});

export default app;

// repo updated to public repo
