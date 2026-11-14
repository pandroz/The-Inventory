const express = require('express');

const shoppingManagerController = require('../controllers/shoppingManager');
const isAuth = require('../middleware/isAuth');
const { doubleCsrfProtection } = require('../middleware/csrf');

const router = express.Router();

router.get('/', isAuth, doubleCsrfProtection, shoppingManagerController.getShoppingList);

router.get('/upsert-list', isAuth, doubleCsrfProtection, shoppingManagerController.upsertList);

router.post('/add-item', isAuth, doubleCsrfProtection, shoppingManagerController.addItem);

router.post('/delete-item', isAuth, doubleCsrfProtection, shoppingManagerController.deleteItem);

router.post('/update-item', isAuth, doubleCsrfProtection, shoppingManagerController.updateItem);

router.post('/send-list', isAuth, doubleCsrfProtection, shoppingManagerController.sendListOnTelegram);


module.exports = router;