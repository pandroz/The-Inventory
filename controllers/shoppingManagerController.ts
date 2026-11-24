import _ from "lodash";
import { type Request, type Response, type NextFunction } from "express";

import Item from "#models/item.js";
import User from "#models/user.js";
import TgUser from "#models/tgUser.js";
import ShoppingManager from "#models/shoppingManager.js";

import { generateToken } from "#middleware/csrf.js";
import tgBot from "#services/telegramBot.js";
import utils from "#util/utils.js";
import { ObjectId } from "mongoose";



type UserDoc = InstanceType<typeof User>;
type ItemDoc = InstanceType<typeof Item>;
type TgUserDoc = InstanceType<typeof TgUser>;
type ShoppingListDoc = InstanceType<typeof ShoppingManager>;



export const getShoppingList = (req: RequestWithUser, res: Response, next: NextFunction) => {
	const csrfToken = generateToken(req, res);

	const userId = req.user?._id as unknown as ObjectId;

	ShoppingManager.find({
		userId: userId,
	})
		.sort({ createdAt: -1 })
		.populate<{ item: ItemDoc | null }>("item")
		.then((result: any[]) => {
			// Remove items that don't need to be bought
			let toRemove: ItemDoc["_id"][] = [];
			_.each(result, (shopList: ShoppingListPopulated, i) => {
				let item: ItemDoc | null = shopList.item;
				if (item) {
					let qtyToBuy = (item.lowStockAlert || 0) - (item.qty || 0);

					if (qtyToBuy > 0) {
						shopList.itemQty = qtyToBuy;
					} else if (qtyToBuy <= 0 && !shopList.forceBuy) {
						toRemove.push(shopList.item._id);
						ShoppingManager.deleteOne({ _id: shopList._id })
							.then((result) => {
								console.log("Deleted item", result);
							})
							.catch((err) => {
								console.log("Error deleting item", err);
							});
					}
				}
			});

			result = _.orderBy(
				_.filter(result, (list) => !_.includes(toRemove, list.item._id)),
				"buyPriority",
				"desc",
			);

			res.render("shoppingManager/shoppingManager", {
				pageTitle: "Shopping Manager",
				path: "/shopping-manager",
				searchType: "shoppingManager",
				shoppingList: result,
				user: req.user,
				csrfToken,
			});
		});
};

export const deleteItem = (req: Request, res: Response, next: NextFunction) => {
	const id = req.body.itemId;
	console.log("id is ==> ", id);
	ShoppingManager.deleteOne({
		_id: id,
	})
		.then((result) => {
			console.log("Deleted item", result);
			res.status(200).json({ message: "Item deleted successfully" });
		})
		.catch((err) => {
			res.status(200).json({ message: "Error deleting item: " + err });
			console.log("Error deleting item", err);
		});
};

export const updateItem = (req: RequestWithUser, res: Response, next: NextFunction) => {
	const itemId = req.body.itemId;
	const itemQty = req.body.qty;
	const itemName = req.body.itemName;
	const isBought = req.body.isBought;
	const userId = req.user?._id as unknown as ObjectId;

	let newDoc: Partial<ShoppingListDoc> = {
		itemQty: itemQty,
		itemName: itemName,
		isBought: isBought,
		userId: userId,
	};

	newDoc = _.omitBy(newDoc, _.isUndefined);

	ShoppingManager.findOneAndUpdate(
		{
			_id: itemId,
		},
		newDoc,
	)
		.then((result) => {
			console.log("Updated item", result);
			res.status(200).json({ message: "Item updated successfully" });
		})
		.catch((err) => {
			res.status(500).json({ message: "Error updating item: " + err });
			console.log("Error updating item", err);
		});
};

export const upsertList = (req: RequestWithUser, res: Response, next: NextFunction) => {
	const userId = req.user?._id as unknown as ObjectId;

	Item.aggregate([
		{
			$match: {
				userId: userId,
				$expr: {
					$or: [
						{
							$gte: [new Date(), "$expirationDate"],
						},
						{
							$gte: ["$lowStockAlert", "$qty"],
						},
					],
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
				from: "shoppingmanager",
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
	]).then((itemsToAdd) => {
		itemsToAdd.forEach((item) => {
			let qtyToBuy = (item.lowStockAlert || 0) - (item.qty || 0);

			if (qtyToBuy > 0 && qtyToBuy !== _.get(item, "shopList.itemQty", 0)) {
				ShoppingManager.findOneAndUpdate(
					{
						userId: userId,
						item: item._id,
					},
					{
						itemName: item.name,
						itemQty: qtyToBuy,
						updatedAt: new Date(),
					},
					{
						new: true,
						upsert: true,
					},
				)
					.then((result) => {
						console.log("Upserted item", result);
					})
					.catch((err) => {
						console.log("Error upserting item", err);
						res.redirect("/error");
					});
			}
		});
		res.redirect("/shopping-manager");
	});
};

export const addItem = (req: Request, res: Response, next: NextFunction) => {
	let itemid = req.body.itemId;
	const userId = req.user?._id as UserDoc["_id"];

	Item.findById(itemid)
		.then((item) => {
			if (item) {
				const itemToBuy = new ShoppingManager({
					itemName: item.name,
					itemQty: item.qty,
					item: itemid,
					forceBuy: true,
					userId: userId,
					createdAt: new Date(),
				});
				itemToBuy
					.save()
					.then((result) => {
						console.log("(addItem - Saving ShoppingManager) Saved item", result);
						res.status(200).json({ message: "Item saved successfully" });
					})
					.catch((err) => {
						res.status(500).json({ message: "Error saving item: " + err });
						console.log("(addItem - Saving ShoppingManager) Error saving item", err);
					});
			}
		})
		.catch((err) => {
			res.status(500).json({ message: "Error saving item: " + err });
			console.log("(addItem - Finding Item) Error saving item", err);
		});
};

export const sendListOnTelegram = (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?._id as unknown as ObjectId;

	ShoppingManager.find({
		userId: userId,
		isBought: {
			$ne: true,
		},
	})
		.sort({ buyPriority: -1 })
		.then((items) => {
			if (items.length === 0) {
				res.status(200).json({ message: "Non ci sono oggetti da comprare" });
				return;
			}
			let message = utils.formatShoppingList(items);
            if (req.user) {
                const user = req.user as UserDoc;
                user
                    .populate<{ telegramId: TgUserDoc }>("telegramId")
                    .then((user) => {
                        const userTelegramData = user.telegramId;
                        
                        tgBot.sendMessageToUser(tgBot, userTelegramData.telegramId, message)
                            .then((result:any) => {
                                if (result.success) {
                                    res.status(200).json({ message: `Lista della spesa inviata a ${user.telegramId.username}` });
                                } else {
                                    res.status(500).json({ message: "Error sending shopping list to Telegram: " + result.error });
                                }
                            })
                            .catch((err: Error) => {
                                res.status(500).json({ message: "Error sending shopping list to Telegram: " + err });
                                console.log("Error sending shopping list to Telegram", err);
                            });
                    })
                    .catch((err) => {
                        res.status(500).json({ message: "Error retrieving user Telegram ID: " + err });
                        console.log("Error retrieving user Telegram ID", err);
                    });
            }
		})
		.catch((err) => {
			res.status(500).json({ message: "Error sending shopping list to Telegram: " + err });
			console.log("Error sending shopping list to Telegram", err);
		});
};

export default {
	getShoppingList,
	deleteItem,
	updateItem,
	upsertList,
	addItem,
	sendListOnTelegram,
};
