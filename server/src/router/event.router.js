import { Router } from 'express';
import { createEvent, getAllEvents, getEventById, updateEventById, deleteEventById, deleteAllEvent } from '../controller/event.controller.js';

const eventRouter = Router();

eventRouter.post('/event', createEvent);
eventRouter.get('/event', getAllEvents);
eventRouter.get('/event/:eventId', getEventById);
eventRouter.patch('/event/:eventId', updateEventById);
eventRouter.delete('/event/:eventId', deleteEventById);
eventRouter.delete('/event', deleteAllEvent);

export default eventRouter;
