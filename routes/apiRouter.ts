import express from 'express';

import apiController from '#controllers/api.js';

const router = express.Router();


router.get('/search-images', apiController.searchImagesParse);

router.post('/barcode', apiController.barcode);

export default router;
