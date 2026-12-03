import { Router } from 'express';
import { createBooking, deleteAllBookings, deleteBookingById, getAllBookings, getBookingById } from '../controller/booking.controller.js';

const bookingRouter = Router();

bookingRouter.post('/booking', createBooking);
bookingRouter.get('/booking', getAllBookings);
bookingRouter.get('/booking/:bookingId', getBookingById);
bookingRouter.delete('/booking', deleteAllBookings);
bookingRouter.delete('/booking/:bookingId', deleteBookingById);

export default bookingRouter;
