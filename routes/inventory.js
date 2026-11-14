const express = require('express');

const inventoryController = require('../controllers/inventory');
const isAuth = require('../middleware/isAuth');
const { doubleCsrfProtection } = require('../middleware/csrf');

const router = express.Router();

// GET
router.get('/', isAuth, inventoryController.getInvetory);

router.get('/edit-item/:itemId', isAuth, inventoryController.getEditItemPage);



// POST
router.post('/add-item', isAuth, doubleCsrfProtection, inventoryController.postAddItem);

router.post('/delete-item', isAuth, doubleCsrfProtection, inventoryController.postDeleteItem);

router.post('/edit-item', isAuth, doubleCsrfProtection, inventoryController.postEditItem);

router.post('/edit-quantity', isAuth, doubleCsrfProtection, inventoryController.postEditQuantity);


module.exports = router;

