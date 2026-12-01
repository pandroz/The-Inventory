import type { Types } from "mongoose";

import type { UserData } from "../models/user.js";
import type { TgUserData } from "../models/tgUser.js";
import type { UserPreferencesData } from "../models/userPreferences.js";
import type { ItemData } from "../models/item.js";
import type { ShoppingListData } from "../models/shoppingManager.js";
import type { TodoData } from "../models/todo.js";
import type { EventData } from "../models/event.js";
import type {
	WithMeta,
	PublicUser,
	PublicUserPopulated,
	UserSummary,
	PublicTgUser,
	PublicUserPreferences,
	PublicItem,
	PublicShoppingListEntry,
	PublicShoppingListEntryPopulated,
	PublicTodo,
	PublicEvent,
} from "../types/public.js";

/* ------------------------------------------------------------------ */
/* Helper                                                              */
/* ------------------------------------------------------------------ */

/**
 * Converte un Document in oggetto semplice.
 * Il cast è necessario perché le interfacce *Data non dichiarano
 * createdAt/updatedAt (li aggiunge Mongoose con timestamps: true).
 */
export function toPlain<T>(doc: { toObject(): unknown }): WithMeta<T> {
	return doc.toObject() as WithMeta<T>;
}

/* ------------------------------------------------------------------ */
/* User                                                                */
/* ------------------------------------------------------------------ */

export function toPublicUser(user: WithMeta<UserData>): PublicUser {
	return {
		_id: user._id,
		username: user.username,
		email: user.email,
		name: user.name,
		lastName: user.lastName,
		roles: user.roles,
		isActive: user.isActive,
		lastActive: user.lastActive,
		phoneNumber: user.phoneNumber,
		telegramId: user.telegramId,
		avatar: user.avatar,
		isBlocked: user.isBlocked,
		userBio: user.userBio,
		isVerified: user.isVerified,
		isDeleted: user.isDeleted,
		userPreferences: user.userPreferences,
		calendarId: user.calendarId,
		createdAt: user.createdAt,
		updatedAt: user.updatedAt,
		googleConnected: user.googleTokens != null,
	};
}

export function toUserSummary(user: WithMeta<UserData>): UserSummary {
	return {
		_id: user._id,
		username: user.username,
		name: user.name,
		lastName: user.lastName,
		avatar: user.avatar,
	};
}

/** Utente con telegramId e userPreferences già popolati */
export type PopulatedUserSource = Omit<WithMeta<UserData>, "telegramId" | "userPreferences"> & {
	telegramId: WithMeta<TgUserData> | null;
	userPreferences: WithMeta<UserPreferencesData> | null;
};

export function toPublicUserPopulated(user: PopulatedUserSource): PublicUserPopulated {
	const { telegramId, userPreferences, ...base } = user;

	return {
		...toPublicUser({ ...base, telegramId: null, userPreferences: null }),
		telegramId: telegramId ? toPublicTgUser(telegramId) : null,
		userPreferences: userPreferences ? toPublicUserPreferences(userPreferences) : null,
	};
}

/* ------------------------------------------------------------------ */
/* TgUser                                                              */
/* ------------------------------------------------------------------ */

export function toPublicTgUser(tgUser: WithMeta<TgUserData>): PublicTgUser {
	return {
		_id: tgUser._id,
		username: tgUser.username,
		firstName: tgUser.firstName,
		lastName: tgUser.lastName,
		isActive: tgUser.isActive,
	};
}

/* ------------------------------------------------------------------ */
/* UserPreferences                                                     */
/* ------------------------------------------------------------------ */

export function toPublicUserPreferences(prefs: WithMeta<UserPreferencesData>): PublicUserPreferences {
	return {
		_id: prefs._id,
		language: prefs.language,
		dailyReportSubscription: prefs.dailyReportSubscription,
		telegramNotifications: prefs.telegramNotifications,
		emailNotifications: prefs.emailNotifications,
		todoReminders: prefs.todoReminders,
		shoppingNotifications: prefs.shoppingNotifications,
		lowStockAlerts: prefs.lowStockAlerts,
		theme: prefs.theme,
		createdAt: prefs.createdAt,
		updatedAt: prefs.updatedAt,
	};
}

/* ------------------------------------------------------------------ */
/* Item                                                                */
/* ------------------------------------------------------------------ */

export function toPublicItem(item: WithMeta<ItemData>): PublicItem {
	return {
		_id: item._id,
		name: item.name,
		category: item.category,
		qty: item.qty,
		unit: item.unit,
		lowStockAlert: item.lowStockAlert,
		buyPriority: item.buyPriority,
		storageLocation: item.storageLocation,
		expirationDate: item.expirationDate,
		price: item.price,
		preferredSupplier: item.preferredSupplier,
		notes: item.notes,
		imageUrl: item.imageUrl,
		barcode: item.barcode,
		createdAt: item.createdAt,
		updatedAt: item.updatedAt,
	};
}

/* ------------------------------------------------------------------ */
/* ShoppingList                                                        */
/* ------------------------------------------------------------------ */

export function toPublicShoppingListEntry(entry: WithMeta<ShoppingListData>): PublicShoppingListEntry {
	return {
		_id: entry._id,
		itemName: entry.itemName,
		itemQty: entry.itemQty,
		item: entry.item,
		forceBuy: entry.forceBuy,
		isBought: entry.isBought,
		createdAt: entry.createdAt,
		updatedAt: entry.updatedAt,
	};
}

/** Voce con `item` popolato (populate("item")) */
export type PopulatedShoppingSource = Omit<WithMeta<ShoppingListData>, "item"> & {
	item: WithMeta<ItemData> | null;
};

export function toPublicShoppingListEntryPopulated(entry: PopulatedShoppingSource): PublicShoppingListEntryPopulated {
	return {
		_id: entry._id,
		itemName: entry.itemName,
		itemQty: entry.itemQty,
		item: entry.item ? toPublicItem(entry.item) : null,
		forceBuy: entry.forceBuy,
		isBought: entry.isBought,
		createdAt: entry.createdAt,
		updatedAt: entry.updatedAt,
	};
}

/* ------------------------------------------------------------------ */
/* Todo                                                                */
/* ------------------------------------------------------------------ */

export function toPublicTodo(todo: WithMeta<TodoData>): PublicTodo {
	return {
		_id: todo._id,
		description: todo.description,
		addDescr: todo.addDescr,
		done: todo.done,
		priority: todo.priority,
		category: todo.category,
		completeBy: todo.completeBy,
		completedOn: todo.completedOn,
		recurringPattern: todo.recurringPattern,
		recurringStartDate: todo.recurringStartDate,
		recurringEndDate: todo.recurringEndDate,
		remindMe: todo.remindMe,
		reminderDate: todo.reminderDate,
		assignedTo: todo.assignedTo,
		createdAt: todo.createdAt,
		updatedAt: todo.updatedAt,
	};
}

/* ------------------------------------------------------------------ */
/* Event                                                               */
/* ------------------------------------------------------------------ */

export function toPublicEvent(event: WithMeta<EventData>): PublicEvent {
	return {
		_id: event._id,
		calendarId: event.calendarId,
		title: event.title,
		description: event.description,
		location: event.location,
		start: {
			dateTime: event.start.dateTime,
			date: event.start.date,
			timeZone: event.start.timeZone,
		},
		end: {
			dateTime: event.end.dateTime,
			date: event.end.date,
			timeZone: event.end.timeZone,
		},
		isAllDay: event.isAllDay,
		source: event.source,
		status: event.status,
		// rimappati uno a uno: così non esce l'_id che Mongoose genera per ogni sottodocumento
		attendees: event.attendees.map((a) => ({
			email: a.email,
			displayName: a.displayName,
			responseStatus: a.responseStatus,
		})),
		createdAt: event.createdAt,
		updatedAt: event.updatedAt,
	};
}
