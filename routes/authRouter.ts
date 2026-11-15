import express from 'express';
import { Request, Response, NextFunction } from 'express';

import authController from '#controllers/authController.js';
import { isAuth } from '#middleware/isAuth.js';
import * as csrfModule from '#middleware/csrf.js';

const router = express.Router();

// GETs
router.get('/', isAuth, (req, res, next) => {
    res.redirect('/dashboard');
});

router.get('/login', authController.getLogin);

router.get('/register', authController.getRegister);

router.get('/auth-check', isAuth, authController.authCheck);


// POSTs
router.post('/login', csrfModule.doubleCsrfProtection, authController.postLogin);

router.post('/logout', isAuth, csrfModule.doubleCsrfProtection, authController.postLogout);

router.post('/register', csrfModule.doubleCsrfProtection, authController.postRegister);

router.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (err.code === 'EBADCSRFTOKEN') {
        return req.session.destroy(err => {
            try {
                req.flash('sessionExpiredError', 'Sessione scaduta. Per favore, effettua nuovamente il login.');

            } catch (e) {
                console.log(e);
            } finally {
                return res.redirect(200, '/login');

            }
        });
    };
    next(err);
});

module.exports = router;
export default router;