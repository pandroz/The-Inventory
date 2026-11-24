import express from "express";

import authController from "#controllers/authController.js";
import { generateToken } from "#middleware/csrf.js";

import { type Request, type Response, type NextFunction } from "express";

const router = express.Router();

// Render error page
router.use((req: RequestWithUser, res: Response, next: NextFunction) => {
	res.status(404).render("error/error", {
		csrfToken: generateToken(req, res),
		pageTitle: "Page Not Found",
		path: "error",
		user: req.user,
	});
});

export default router;
