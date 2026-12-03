import { Router } from 'express';
import { createBooking, getBookingStatus } from '../controller/booking.controller.js';

const bookingRouter = Router();

bookingRouter.post('/booking', createBooking);
bookingRouter.get('/booking/:bookingId', getBookingStatus);

export default bookingRouter;
