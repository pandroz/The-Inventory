import express from 'express';
import shoppingManagerController from '#controllers/shoppingManagerController.js';
import { isAuth } from '#middleware/isAuth.js';
import { doubleCsrfProtection } from '#middleware/csrf.js';

const router = express.Router();

router.get('/', isAuth, doubleCsrfProtection, shoppingManagerController.getShoppingList);

router.get('/upsert-list', isAuth, doubleCsrfProtection, shoppingManagerController.upsertList);

router.post('/add-item', isAuth, doubleCsrfProtection, shoppingManagerController.addItem);

router.post('/delete-item', isAuth, doubleCsrfProtection, shoppingManagerController.deleteItem);

router.post('/update-item', isAuth, doubleCsrfProtection, shoppingManagerController.updateItem);

router.post('/send-list', isAuth, doubleCsrfProtection, shoppingManagerController.sendListOnTelegram);


export default router;