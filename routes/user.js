const express = require('express');

const router = express.Router();

const userController = require('../controllers/user');
const isAuth = require('../middleware/isAuth');
const { doubleCsrfProtection } = require('../middleware/csrf');

// GET 
router.get('/', isAuth, userController.getProfile);

// POST
router.post('/edit-profile', isAuth, doubleCsrfProtection, userController.editProfile);

router.post('/edit-preferences', isAuth, doubleCsrfProtection, userController.editPreferences);

router.post('/change-password', isAuth, userController.postChangePassword);
// router.post('/delete-account', isAuth, userController.postDeleteAccount);
// router.post('/update-preferences', isAuth, userController.postUpdatePreferences);

module.exports = router;