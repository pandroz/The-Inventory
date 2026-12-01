import type { Types } from "mongoose";

import type { UserData } from "../models/user.js";
import type { TgUserData } from "../models/tgUser.js";
import type { UserPreferencesData } from "../models/userPreferences.js";
import type { ItemData } from "../models/item.js";
import type { ShoppingListData } from "../models/shoppingManager.js";
import type { TodoData } from "../models/todo.js";
import type { EventData } from "../models/event.js";

/* ------------------------------------------------------------------ */
/* Helper                                                              */
/* ------------------------------------------------------------------ */

/** Aggiunge _id e timestamp che Mongoose genera automaticamente */
export type WithMeta<T> = T & {
	_id: Types.ObjectId;
	createdAt: Date;
	updatedAt: Date;
};

/**
 * Tipo di ciò che arriva al client dopo res.json():
 * ObjectId e Date diventano string.
 */
export type Serialized<T> = T extends Types.ObjectId
	? string
	: T extends Date
		? string
		: T extends (infer U)[]
			? Serialized<U>[]
			: T extends object
				? { [K in keyof T]: Serialized<T[K]> }
				: T;

/** Risposta di errore standard */
export type ErrorBody = { error: string };

/* ------------------------------------------------------------------ */
/* User                                                                */
/* ------------------------------------------------------------------ */

/** Campi che NON devono mai uscire dal server */
type UserSecretFields = "password" | "googleTokens" | "channelId" | "channelExpiry" | "channelRefreshToken";

/** Profilo dell'utente loggato (il proprio) */
export type PublicUser = WithMeta<Omit<UserData, UserSecretFields | "createdAt" | "updatedAt">> & {
	/** Derivato da googleTokens !== null, utile al frontend senza esporre i token */
	googleConnected: boolean;
};

/** Dati minimi per mostrare un utente in liste, assegnazioni, ecc. */
export type UserSummary = Pick<WithMeta<UserData>, "_id" | "username" | "name" | "lastName" | "avatar">;

/** Vista admin: tutto tranne i segreti */
export type AdminUser = WithMeta<Omit<UserData, UserSecretFields | "createdAt" | "updatedAt">>;

/** PublicUser con i riferimenti popolati */
export type PublicUserPopulated = Omit<PublicUser, "telegramId" | "userPreferences"> & {
	telegramId: PublicTgUser | null;
	userPreferences: PublicUserPreferences | null;
};

/* ------------------------------------------------------------------ */
/* TgUser                                                              */
/* ------------------------------------------------------------------ */

export type PublicTgUser = Pick<
	WithMeta<TgUserData>,
	"_id" | "username" | "firstName" | "lastName" | "isActive"
>;

/* ------------------------------------------------------------------ */
/* UserPreferences                                                     */
/* ------------------------------------------------------------------ */

export type PublicUserPreferences = WithMeta<Omit<UserPreferencesData, "userId">>;

/* ------------------------------------------------------------------ */
/* Item                                                                */
/* ------------------------------------------------------------------ */

export type PublicItem = WithMeta<Omit<ItemData, "userId">>;

/** Per la creazione: userId arriva dalla sessione, non dal body */
export type CreateItemInput = Pick<ItemData, "name"> & Partial<Omit<ItemData, "userId" | "name">>;

/* ------------------------------------------------------------------ */
/* ShoppingList                                                        */
/* ------------------------------------------------------------------ */

export type PublicShoppingListEntry = WithMeta<Omit<ShoppingListData, "userId">>;

/** Con l'Item popolato (populate("item")) */
export type PublicShoppingListEntryPopulated = Omit<PublicShoppingListEntry, "item"> & {
	item: PublicItem | null;
};

export type CreateShoppingListInput = Pick<ShoppingListData, "itemName" | "itemQty"> &
	Partial<Pick<ShoppingListData, "item" | "forceBuy">>;

/* ------------------------------------------------------------------ */
/* Todo                                                                */
/* ------------------------------------------------------------------ */

export type PublicTodo = WithMeta<Omit<TodoData, "userId">>;

export type CreateTodoInput = Pick<TodoData, "description"> & Partial<Omit<TodoData, "userId" | "description">>;

/* ------------------------------------------------------------------ */
/* Event                                                               */
/* ------------------------------------------------------------------ */

/** Niente userId, googleEventId interno né il payload grezzo di Google */
export type PublicEvent = WithMeta<Omit<EventData, "userId" | "googleEventId" | "rawGoogleEvent">>;

/* ------------------------------------------------------------------ */
/* Risposte JSON (quello che vede il frontend)                         */
/* ------------------------------------------------------------------ */

export type PublicUserJSON = Serialized<PublicUser>;
export type PublicItemJSON = Serialized<PublicItem>;
export type PublicShoppingListEntryJSON = Serialized<PublicShoppingListEntry>;
export type PublicTodoJSON = Serialized<PublicTodo>;
export type PublicEventJSON = Serialized<PublicEvent>;