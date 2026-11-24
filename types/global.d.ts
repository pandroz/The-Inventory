import Item from "#models/item.js";
import User from "#models/user.js";
import TgUser from "#models/tgUser.js";
import ShoppingManager from "#models/shoppingManager.js";
import UserPreferences from "#models/userPreferences.ts";

import type { Request } from "express";
import userPreferences from "#models/userPreferences.ts";
import { User } from "telegraf/types";

declare global {
	type UserDoc = InstanceType<typeof User>;
	type ItemDoc = InstanceType<typeof Item>;
	type TgUserDoc = InstanceType<typeof TgUser>;
	type ShoppingListDoc = InstanceType<typeof ShoppingManager>;
	type UserPreferencesDoc = InstanceType<typeof UserPreferences>;

	type RequestWithUser = Request & {
		user?: UserDoc;
	};

	type ShoppingListPopulated = Omit<ShoppingListDoc, "item"> & {
		item: ItemDoc;
	};
	
	type TgUserPopulated = Omit<UserDoc, "telegramId"> & {
		telegramId: TgUserDoc;
	}

	type UserPreferencesPopulated = Omit<UserDoc, "userPreferences"> & {
		userPreferences: UserPreferencesDoc
	}
}

export {};
