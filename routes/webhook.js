import express from 'express';
const router = express.Router();
import webhookController from '#controllers/webhookController.js';

router.post('/calendar', webhookController.handleCalendarWebhook);

export default router;