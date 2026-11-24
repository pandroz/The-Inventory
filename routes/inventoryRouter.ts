import express from 'express';

import inventoryController from '#controllers/inventoryController.js';
import { isAuth } from '#middleware/isAuth.js';
import { doubleCsrfProtection } from '#middleware/csrf.js';

const router = express.Router();

// GET
router.get('/', isAuth, inventoryController.getInvetory);

router.get('/edit-item/:itemId', isAuth, inventoryController.getEditItemPage);



// POST
router.post('/add-item', isAuth, doubleCsrfProtection, inventoryController.postAddItem);

router.post('/delete-item', isAuth, doubleCsrfProtection, inventoryController.postDeleteItem);

router.post('/edit-item', isAuth, doubleCsrfProtection, inventoryController.postEditItem);

router.post('/edit-quantity', isAuth, doubleCsrfProtection, inventoryController.postEditQuantity);


export default router;

