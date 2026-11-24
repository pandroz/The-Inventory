import express from 'express';
import webhookController from '#controllers/webhookController.js';

const router = express.Router();

router.post('/calendar', webhookController.handleCalendarWebhook);

export default router;