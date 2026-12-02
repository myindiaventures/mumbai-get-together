import { Router } from 'express';
import { createEvent, getAllEvents, getEventById, deleteEventById, deleteAllEvent } from '../controller/event.controller.js';

const eventRouter = Router();

eventRouter.post('/event', createEvent);
eventRouter.get('/event', getAllEvents);
eventRouter.get('/event/:eventId', getEventById);
eventRouter.delete('/event/:eventId', deleteEventById);
eventRouter.delete('/event', deleteAllEvent);

export default eventRouter;