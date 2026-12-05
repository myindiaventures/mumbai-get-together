import { Router } from 'express';
import { sendEventUpdate } from '../controller/email.controller.js';

const emailRouter = Router();

emailRouter.post('/email/event-update', sendEventUpdate);

export default emailRouter;