import User from '#models/user.js';
import UserPreferences from '#models/userPreferences.js';
import Item from '#models/item.js';
import Todo from '#models/todo.js';
import ShoppingList from '#models/shoppingManager.js';
import TgUser from '#models/tgUser.js';
import argon2 from 'argon2';

import { generateToken } from '#middleware/csrf.js';

import { type Request, type Response, type NextFunction  } from 'express';
import { ObjectId } from 'mongoose';

export const getProfile = (req: RequestWithUser, res: Response, next: NextFunction) => {
    User.findById(req.session.userId)
        .populate<{ telegramId: TgUserDoc }>('telegramId')
        .populate<{ userPreferences: UserPreferencesDoc}>('userPreferences')
        .then(async user => {
            if (!user) {
                return res.redirect('/login');
            }

            const userId = user._id as unknown as ObjectId;

            if (!user.userPreferences) {
                const userPreferences:UserPreferencesDoc = new UserPreferences({
                    userId: user._id
                });
                await userPreferences.save();
                user.userPreferences = userPreferences;
                await user.save();
            }

            res.render('user/profile', {
                csrfToken: generateToken(req, res),
                pageTitle: "Profile - Pandro's Home",
                path: '/profile',
                user: user,
                telegramUserError: req.flash('telegramUserError'),
                stats: {
                    itemAmount: await Item.countDocuments({ userId: userId }),
                    todoAmount: await Todo.countDocuments({ userId: userId }),
                    shoppingListAmount: await ShoppingList.countDocuments({ userId: userId })
                }
                /*
                let totalItems = await Item.countDocuments({ userId: userId as ObjectId });
                */
            });
        })
        .catch(err => console.log(err));
};

export const editProfile = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    const telegramUsername = req.body.telegramUsername;

    let tgUser = await TgUser.findOne({
        username: telegramUsername
    });

    if (!tgUser) {
        req.flash('telegramUserError', `Non è stato possibile trovare un utente Telegram con username @${telegramUsername}. Assicurati di aver inviato il comando /start al bot <a href="https://t.me/pandroHomeBot" target="_blank">@pandroHomeBot</a> e di averlo aggiunto al gruppo @pandroHomeBot con lo stesso username prima di collegare il tuo account.`);
        res.redirect('/profile');
    } else {
        try {
            req.body.telegramId = tgUser ? tgUser._id : null;
            User.findById(req.session.userId)
                .then((user) => {
                    if (!user) {
                        return res.redirect('/login');
                    } else {
                        user.updateUser(req.body);
                    }
                })
                .catch(err => console.log(err));
        } catch (err) {
            console.log('Error updating user profile:', err);
            req.flash('telegramUserError', 'Si è verificato un errore durante l\'aggiornamento del profilo. Riprova più tardi.');
        }
        
        res.redirect('/profile');
    }
};

export const editPreferences = (req: RequestWithUser, res: Response, next: NextFunction) => {
    UserPreferences.findById(req.user?.userPreferences)
        .then(userPref => {
            if (userPref) {
                let data = {
                    ...req.body,
                    "emailNotifications": req.body.emailNotifications === 'on',
                    "dailyReportSubscription": req.body.dailyReportSubscription === 'on',
                    "telegramNotifications": req.body.telegramNotifications === 'on',
                    "todoReminders": req.body.todoReminders === 'on',
                    "shoppingNotifications": req.body.shoppingNotifications === 'on',
                    "lowStockAlerts": req.body.lowStockAlerts === 'on',
                }
                userPref.updatePreferences(data);
            }
            res.redirect('/profile');
        })
        .catch(err => console.log(err));
}

export const postChangePassword = (req: RequestWithUser, res: Response, next: NextFunction) => {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
        req.flash('passwordError', 'Per favore, compila tutti i campi.');
        return res.redirect('/profile');
    }

    if (newPassword.length < 8) {
        req.flash('passwordError', 'La nuova password deve essere di almeno 8 caratteri.');
        return res.redirect('/profile');
    }

    if (newPassword !== confirmNewPassword) {
        req.flash('passwordError', 'Le password non corrispondono.');
        return res.redirect('/profile');
    }

    User.findById(req.session.userId)
        .then(user => {
            if (!user) {
                return res.redirect('/login');
            }

            argon2.verify(user.password, currentPassword).then(isVerified => {
                if (!isVerified) {
                    req.flash('passwordError', 'Password errata.');
                    return res.redirect('/profile');
                } else {
                    argon2.hash(newPassword).then(hashedPassword => {
                        user.password = hashedPassword;
                        user.save();
                        res.redirect('/profile');
                    });
                }
            });
        })
        .catch(err => console.log(err));
}

export default {
    getProfile,
    editProfile,
    editPreferences,
    postChangePassword
}