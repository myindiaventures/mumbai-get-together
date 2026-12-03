import { Router } from 'express';
import { createOrder, handleRazorpayWebhook, verifyPayment } from '../controller/payment.controller.js';

const paymentRouter = Router();

paymentRouter.post('/payment/order', createOrder);
paymentRouter.post('/payment/verify', verifyPayment);
paymentRouter.post('/payment/webhook', handleRazorpayWebhook);

export default paymentRouter;
