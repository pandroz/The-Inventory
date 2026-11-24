import express from "express";

const router = express.Router();

import userController from "#controllers/userController.js";
import { isAuth } from "#middleware/isAuth.js";
import { doubleCsrfProtection } from "#middleware/csrf.js";

// GET
router.get("/", isAuth, userController.getProfile);

// POST
router.post("/edit-profile", isAuth, doubleCsrfProtection, userController.editProfile);

router.post("/edit-preferences", isAuth, doubleCsrfProtection, userController.editPreferences);

router.post("/change-password", isAuth, userController.postChangePassword);
// router.post('/delete-account', isAuth, userController.postDeleteAccount);
// router.post('/update-preferences', isAuth, userController.postUpdatePreferences);

export default router;
