import express from 'express';
import cors from 'cors';

// db connection
import { connectDB } from "./config/mongodb.config.js";

// router registration
import defaultRouter from "./router/default.router.js";
import eventRouter from './router/event.router.js';

const app = express();

app.use(cors());
app.use(express.json());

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

export default app;

// repo updated to public repo