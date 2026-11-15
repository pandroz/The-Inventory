import { Request, Response, NextFunction } from 'express';

export const isAuth = (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    } else
        next();
};

export default {
    isAuth
};