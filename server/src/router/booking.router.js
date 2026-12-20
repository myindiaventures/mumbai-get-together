import { Router } from 'express';
import { confirmBookingPayment, createBooking, deleteAllBookings, deleteBookingById, getAllBookings, getBookingById, getFilteredBookings, handleRazorpayWebhook } from '../controller/booking.controller.js';

const bookingRouter = Router();

bookingRouter.post('/booking', createBooking);
bookingRouter.post('/booking/:bookingId/confirm', confirmBookingPayment);
bookingRouter.post('/webhooks/razorpay', handleRazorpayWebhook);
bookingRouter.get('/booking', getAllBookings);
bookingRouter.get('/booking/:bookingId', getBookingById);
bookingRouter.get('/bookings/filtered', getFilteredBookings);
bookingRouter.delete('/booking', deleteAllBookings);
bookingRouter.delete('/booking/:bookingId', deleteBookingById);

export default bookingRouter;
