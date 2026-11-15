import express from 'express';

import dashboardController from '#controllers/dashboard.js';
import { isAuth } from '#middleware/isAuth.js';
import { doubleCsrfProtection } from '#middleware/csrf.js';

const router = express.Router();

// GET
router.get('/', isAuth, dashboardController.getDashboard);


// POST



export default router;

