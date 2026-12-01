import argon2 from "argon2";
import type { Request, Response } from "express";

import User from "#models/user.js";
import UserPreferences from "#models/userPreferences.js";
import Item from "#models/item.js";
import Todo from "#models/todo.js";
import ShoppingList from "#models/shoppingManager.js";
import TgUser from "#models/tgUser.js";

import type { UpdateUserData } from "#models/user.js";
import type { TgUserData } from "#models/tgUser.js";
import type { UserPreferencesData, UpdateUserPreferencesData } from "#models/userPreferences.js";
import type { WithMeta } from "#types/public.js";
import { toPlain, toPublicUserPopulated, type PopulatedUserSource } from "#mappers/index.js";

import { generateToken } from "#middleware/csrf.js";

/* ------------------------------------------------------------------ */
/* Tipi locali del controller                                         */
/* ------------------------------------------------------------------ */

type PopulatedRefs = {
	telegramId: WithMeta<TgUserData> | null;
	userPreferences: WithMeta<UserPreferencesData> | null;
};

// userId arriva dalla sessione. telegramId lo calcola il server, non il client
type EditProfileBody = Omit<UpdateUserData, "telegramId"> & {
	telegramUsername?: string;
};

// Le checkbox HTML inviano "on" se spuntate e non inviano nulla se non lo sono
type Checkbox = "on" | undefined;

type EditPreferencesBody = {
	language?: string;
	theme?: string;
	emailNotifications?: Checkbox;
	dailyReportSubscription?: Checkbox;
	telegramNotifications?: Checkbox;
	todoReminders?: Checkbox;
	shoppingNotifications?: Checkbox;
	lowStockAlerts?: Checkbox;
};

type ChangePasswordBody = {
	currentPassword?: string;
	newPassword?: string;
	confirmNewPassword?: string;
};

/* ------------------------------------------------------------------ */
/* Handlers                                                           */
/* ------------------------------------------------------------------ */

export const getProfile = async (req: Request, res: Response) => {
	const user = await User.findById(req.session.userId); // UserDocument | null
	if (!user) {
		return res.redirect("/login");
	}

	// Se mancano le preferenze le creo e le collego
	if (!user.userPreferences) {
		const preferences = new UserPreferences({ userId: user._id });
		await preferences.save();
		user.userPreferences = preferences._id;
		await user.save();
	}

	const populated = await user.populate<PopulatedRefs>(["telegramId", "userPreferences"]);

	const [itemAmount, todoAmount, shoppingListAmount] = await Promise.all([
		Item.countDocuments({ userId: user._id }),
		Todo.countDocuments({ userId: user._id }),
		ShoppingList.countDocuments({ userId: user._id }),
	]);

	res.render("user/profile", {
		csrfToken: generateToken(req, res),
		pageTitle: "Profile - Pandro's Home",
		path: "/profile",
		// Passa dal mapper: nel template non arrivano password, token Google, ecc.
		user: toPublicUserPopulated(toPlain<PopulatedUserSource>(populated)),
		telegramUserError: req.flash("telegramUserError"),
		stats: { itemAmount, todoAmount, shoppingListAmount },
	});
};

export const editProfile = async (req: Request<object, unknown, EditProfileBody>, res: Response) => {
	const { telegramUsername, name, lastName, email, phoneNumber, userBio } = req.body;

	// typeof evita che un body malevolo passi un oggetto ({ $ne: null }) a findOne
	const tgUser = typeof telegramUsername === "string" ? await TgUser.findOne({ username: telegramUsername }) : null;

	if (!tgUser) {
		req.flash(
			"telegramUserError",
			`Non è stato possibile trovare un utente Telegram con username @${telegramUsername}. Assicurati di aver inviato il comando /start al bot <a href="https://t.me/pandroHomeBot" target="_blank">@pandroHomeBot</a> e di averlo aggiunto al gruppo @pandroHomeBot con lo stesso username prima di collegare il tuo account.`,
		);
		return res.redirect("/profile");
	}

	const user = await User.findById(req.session.userId);
	if (!user) {
		return res.redirect("/login");
	}

	try {
		await user.updateUser({
			name,
			lastName,
			email,
			phoneNumber,
			userBio,
			telegramId: tgUser._id,
		});
	} catch (err) {
		console.log("Error updating user profile:", err);
		req.flash("telegramUserError", "Si è verificato un errore durante l'aggiornamento del profilo. Riprova più tardi.");
	}

	res.redirect("/profile");
};

export const editPreferences = async (req: Request<object, unknown, EditPreferencesBody>, res: Response) => {
	const userId = req.session.userId;
	if (!userId) {
		return res.redirect("/login");
	}

	const preferences = await UserPreferences.findOne({ userId });

	if (preferences) {
		const body = req.body;

		const data: UpdateUserPreferencesData = {
			language: body.language,
			theme: body.theme,
			emailNotifications: body.emailNotifications === "on",
			dailyReportSubscription: body.dailyReportSubscription === "on",
			telegramNotifications: body.telegramNotifications === "on",
			todoReminders: body.todoReminders === "on",
			shoppingNotifications: body.shoppingNotifications === "on",
			lowStockAlerts: body.lowStockAlerts === "on",
		};

		await preferences.updatePreferences(data);
	}

	res.redirect("/profile");
};

export const postChangePassword = async (req: Request<object, unknown, ChangePasswordBody>, res: Response) => {
	const { currentPassword, newPassword, confirmNewPassword } = req.body;

	if (!currentPassword || !newPassword || !confirmNewPassword) {
		req.flash("passwordError", "Per favore, compila tutti i campi.");
		return res.redirect("/profile");
	}

	if (newPassword.length < 8) {
		req.flash("passwordError", "La nuova password deve essere di almeno 8 caratteri.");
		return res.redirect("/profile");
	}

	if (newPassword !== confirmNewPassword) {
		req.flash("passwordError", "Le password non corrispondono.");
		return res.redirect("/profile");
	}

	const user = await User.findById(req.session.userId);
	if (!user) {
		return res.redirect("/login");
	}

	const isVerified = await argon2.verify(user.password, currentPassword);
	if (!isVerified) {
		req.flash("passwordError", "Password errata.");
		return res.redirect("/profile");
	}

	user.password = await argon2.hash(newPassword);
	await user.save();

	res.redirect("/profile");
};

export default {
	getProfile,
	editProfile,
	editPreferences,
	postChangePassword,
};
