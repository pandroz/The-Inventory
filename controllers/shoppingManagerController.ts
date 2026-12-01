import _ from "lodash";
import { isValidObjectId, type Types } from "mongoose";
import type { Request, Response } from "express";

import Item from "#models/item.js";
import TgUser from "#models/tgUser.js";
import ShoppingManager from "#models/shoppingManager.js";

import type { UserData } from "#models/user.js";
import type { ShoppingListData, UpdateShoppingListData } from "#models/shoppingManager.js";
import type { WithMeta } from "#types/public.js";
import { toPlain, toPublicUser, toPublicShoppingListEntryPopulated, type PopulatedShoppingSource } from "#mappers/index.js";
import { getUser, type MessageBody, type NoParams } from "#util/controllerHelpers.js";

import { generateToken } from "#middleware/csrf.js";
import tgBot from "#services/telegramBot.js";
import utils from "#util/utils.js";

/* ------------------------------------------------------------------ */
/* Tipi locali del controller                                          */
/* ------------------------------------------------------------------ */

// Qui "itemId" è l'_id della voce della lista, non dell'Item
type DeleteItemBody = { itemId?: string };

type UpdateItemBody = {
	itemId?: string;
	qty?: number | string;
	itemName?: string;
	isBought?: boolean | "true" | "false";
};

// Qui "itemId" è l'_id dell'Item da aggiungere alla lista
type AddItemBody = { itemId?: string };

// Risultato dell'aggregate in upsertList (vedi $project)
type ItemToRestock = {
	_id: Types.ObjectId;
	name: string;
	lowStockAlert?: number;
	qty?: number;
	shopList?: WithMeta<ShoppingListData>;
};

// Se tgBot.sendMessageToUser è già tipizzato, togli le annotazioni che lo usano
type TelegramSendResult = { success: boolean; error?: string };

/* ------------------------------------------------------------------ */
/* Helper                                                              */
/* ------------------------------------------------------------------ */

const toNumber = (value: unknown): number | undefined => {
	if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
	if (typeof value === "string" && value.trim() !== "") {
		const n = Number(value);
		return Number.isFinite(n) ? n : undefined;
	}
	return undefined;
};

const toBoolean = (value: unknown): boolean | undefined => {
	if (value === true || value === "true") return true;
	if (value === false || value === "false") return false;
	return undefined;
};

/* ------------------------------------------------------------------ */
/* Handlers                                                            */
/* ------------------------------------------------------------------ */

export const getShoppingList = async (req: Request, res: Response) => {
	const user = getUser(req, res);
	if (!user) return;

	const csrfToken = generateToken(req, res);

	const entries = await ShoppingManager.find({ userId: user._id })
		.sort({ createdAt: -1 })
		.populate<{ item: PopulatedShoppingSource["item"] }>("item")
		.lean<PopulatedShoppingSource[]>();

	// Voci da mostrare e voci da eliminare perché non serve più comprarle
	const visible: PopulatedShoppingSource[] = [];
	const toDelete: Types.ObjectId[] = [];

	for (const entry of entries) {
		const item = entry.item;

		if (item) {
			const qtyToBuy = (item.lowStockAlert || 0) - (item.qty || 0);

			if (qtyToBuy > 0) {
				entry.itemQty = qtyToBuy; // solo per la visualizzazione, non viene salvato
			} else if (!entry.forceBuy) {
				toDelete.push(entry._id);
				continue;
			}
		}

		visible.push(entry);
	}

	if (toDelete.length > 0) {
		const result = await ShoppingManager.deleteMany({ _id: { $in: toDelete }, userId: user._id });
		console.log("Deleted items", result);
	}

	// La priorità è sull'Item, non sulla voce della lista
	const sorted = _.orderBy(visible, [(entry) => entry.item?.buyPriority ?? 0], ["desc"]);

	res.render("shoppingManager/shoppingManager", {
		pageTitle: "Shopping Manager",
		path: "/shopping-manager",
		searchType: "shoppingManager",
		shoppingList: sorted.map(toPublicShoppingListEntryPopulated),
		user: toPublicUser(toPlain<UserData>(user)),
		csrfToken,
	});
};

export const deleteItem = async (req: Request<NoParams, unknown, DeleteItemBody>, res: Response<MessageBody>) => {
	const user = getUser(req, res);
	if (!user) return;

	const { itemId } = req.body;
	if (typeof itemId !== "string" || !isValidObjectId(itemId)) {
		return res.status(400).json({ message: "Invalid item id" });
	}

	try {
		const result = await ShoppingManager.deleteOne({ _id: itemId, userId: user._id });
		if (result.deletedCount === 0) {
			return res.status(404).json({ message: "Item not found" });
		}

		console.log("Deleted item", result);
		res.status(200).json({ message: "Item deleted successfully" });
	} catch (err) {
		console.log("Error deleting item", err);
		res.status(500).json({ message: "Error deleting item" });
	}
};

export const updateItem = async (req: Request<NoParams, unknown, UpdateItemBody>, res: Response<MessageBody>) => {
	const user = getUser(req, res);
	if (!user) return;

	const { itemId, itemName } = req.body;
	if (typeof itemId !== "string" || !isValidObjectId(itemId)) {
		return res.status(400).json({ message: "Invalid item id" });
	}

	// Whitelist dei campi modificabili. userId non si tocca mai
	const update: UpdateShoppingListData = {};

	if (typeof itemName === "string" && itemName.trim() !== "") {
		update.itemName = itemName.trim();
	}

	if (req.body.qty !== undefined) {
		const qty = toNumber(req.body.qty);
		if (qty === undefined || qty < 0) {
			return res.status(400).json({ message: "Invalid quantity" });
		}
		update.itemQty = qty;
	}

	const isBought = toBoolean(req.body.isBought);
	if (isBought !== undefined) {
		update.isBought = isBought;
	}

	if (Object.keys(update).length === 0) {
		return res.status(400).json({ message: "Nothing to update" });
	}

	try {
		const result = await ShoppingManager.findOneAndUpdate({ _id: itemId, userId: user._id }, update, { new: true });
		if (!result) {
			return res.status(404).json({ message: "Item not found" });
		}

		console.log("Updated item", result);
		res.status(200).json({ message: "Item updated successfully" });
	} catch (err) {
		console.log("Error updating item", err);
		res.status(500).json({ message: "Error updating item" });
	}
};

export const upsertList = async (req: Request, res: Response) => {
	const user = getUser(req, res);
	if (!user) return;

	try {
		const itemsToAdd = await Item.aggregate<ItemToRestock>([
			{
				$match: {
					userId: user._id,
					$expr: {
						$or: [{ $gte: [new Date(), "$expirationDate"] }, { $gte: ["$lowStockAlert", "$qty"] }],
					},
				},
			},
			{
				$project: {
					_id: 1,
					name: 1,
					lowStockAlert: 1,
					qty: 1,
				},
			},
			{
				$lookup: {
					from: ShoppingManager.collection.name,
					localField: "_id",
					foreignField: "item",
					as: "shopList",
				},
			},
			{
				$unwind: {
					path: "$shopList",
					preserveNullAndEmptyArrays: true,
				},
			},
		]);

		const upserts = itemsToAdd.flatMap((item) => {
			const qtyToBuy = (item.lowStockAlert || 0) - (item.qty || 0);

			// Niente da comprare, oppure la voce è già aggiornata
			if (qtyToBuy <= 0 || qtyToBuy === (item.shopList?.itemQty ?? 0)) return [];

			return [
				ShoppingManager.findOneAndUpdate(
					{ userId: user._id, item: item._id },
					{ itemName: item.name, itemQty: qtyToBuy },
					{ new: true, upsert: true },
				).exec(),
			];
		});

		await Promise.all(upserts);

		res.redirect("/shopping-manager");
	} catch (err) {
		console.log("Error upserting shopping list", err);
		res.redirect("/error");
	}
};

export const addItem = async (req: Request<NoParams, unknown, AddItemBody>, res: Response<MessageBody>) => {
	const user = getUser(req, res);
	if (!user) return;

	const { itemId } = req.body;
	if (typeof itemId !== "string" || !isValidObjectId(itemId)) {
		return res.status(400).json({ message: "Invalid item id" });
	}

	try {
		// userId nel filtro: si possono aggiungere solo i propri Item
		const item = await Item.findOne({ _id: itemId, userId: user._id });
		if (!item) {
			return res.status(404).json({ message: "Item not found" });
		}

		const itemToBuy = new ShoppingManager({
			itemName: item.name,
			itemQty: item.qty,
			item: item._id,
			forceBuy: true,
			userId: user._id,
		});

		const result = await itemToBuy.save();
		console.log("(addItem - Saving ShoppingManager) Saved item", result);
		res.status(200).json({ message: "Item saved successfully" });
	} catch (err) {
		console.log("(addItem) Error saving item", err);
		res.status(500).json({ message: "Error saving item" });
	}
};

export const sendListOnTelegram = async (req: Request, res: Response<MessageBody>) => {
	const user = getUser(req, res);
	if (!user) return;

	try {
		const items = await ShoppingManager.find({
			userId: user._id,
			isBought: { $ne: true },
		});

		if (items.length === 0) {
			return res.status(200).json({ message: "Non ci sono oggetti da comprare" });
		}

		const tgUser = user.telegramId ? await TgUser.findById(user.telegramId) : null;
		if (!tgUser) {
			return res.status(400).json({ message: "Nessun account Telegram collegato al tuo profilo" });
		}

		const message = utils.formatShoppingList(items);
		const result: TelegramSendResult = await tgBot.sendMessageToUser(tgBot, tgUser.telegramId, message);

		if (!result.success) {
			console.log("Error sending shopping list to Telegram", result.error);
			return res.status(500).json({ message: "Error sending shopping list to Telegram" });
		}

		res.status(200).json({ message: `Lista della spesa inviata a ${tgUser.username}` });
	} catch (err) {
		console.log("Error sending shopping list to Telegram", err);
		res.status(500).json({ message: "Error sending shopping list to Telegram" });
	}
};

export default {
	getShoppingList,
	deleteItem,
	updateItem,
	upsertList,
	addItem,
	sendListOnTelegram,
};