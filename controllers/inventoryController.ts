import Item from "#models/item.js";
import User from "#models/user.js";
import { generateToken } from "#middleware/csrf.js";

import { type Request, type Response, type NextFunction } from "express";
import { type ObjectId } from "mongoose";

const ITEM_PER_PAGE = 10;

type UserDoc = InstanceType<typeof User>;

// GET
export const getInvetory = async (req: Request, res: Response, next: NextFunction) => {
	const csrfToken = generateToken(req, res);

	let user: UserDoc = req.user as UserDoc;

	let page: number;
	if (user) {
		if (!user._id) {
			return res.status(401).json({ message: "User not authenticated" });
		} else {
			const userId = user._id as unknown;

			if (req.query.page) {
				page = +req.query.page;
			} else {
				page = 1;
			}

			let totalItems = await Item.countDocuments({
				userId: userId as ObjectId,
			});

			Item.find({
				userId: userId as ObjectId,
			})
				.skip((page - 1) * ITEM_PER_PAGE)
				.limit(ITEM_PER_PAGE)
				.sort({ createdAt: -1 })
				.then((items) => {
					res.render("inventory/inventory", {
						pageTitle: "Dispensa",
						path: "/inventory",
						searchType: "item",
						itemAmount: totalItems,
						items: items,
						csrfToken,
						user: req.user,
						totalItems,
						currentPage: page,
						hasNextPage: page * ITEM_PER_PAGE < totalItems,
						hasPrevPage: page > 1,
						nextPage: page + 1,
						prevPage: page - 1,
						lastPage: Math.ceil(totalItems / ITEM_PER_PAGE),
					});
				})
				.catch((err) => {
					console.log("Error fetching items", err);
				});
		}
	}
};

export const getEditItemPage = (req: Request, res: Response, next: NextFunction) => {
	const csrfToken = generateToken(req, res);

	const id = req.params.itemId;
	Item.findById({
		_id: id,
	})
		.then((item) => {
			res.render("inventory/edit-item", {
				pageTitle: "Edit Item",
				path: "/inventory",
				item: item,
				csrfToken,
				user: req.user,
			});
		})
		.catch((err) => {
			console.log("Error fetching item", err);
		});
};

// POST
export const postAddItem = (req: Request, res: Response, next: NextFunction) => {
	const item = new Item({
		name: req.body.name,
		category: req.body.category,
		qty: req.body.qty,
		unit: req.body.unit,
		lowStockAlert: req.body.lowStockAlert,
		buyPriority: req.body.buyPriority,
		storageLocation: req.body.storageLocation,
		expirationDate: req.body.expirationDate,
		price: req.body.price,
		preferredSupplier: req.body.preferredSupplier,
		notes: req.body.notes,
		imageUrl: req.body.selectedImage,
		userId: req?.user?._id,
		createdAt: new Date(),
	});

	item.save()
		.then((result) => {
			console.log("Saved item", result);
			res.redirect("/inventory");
		})
		.catch((err) => {
			console.log("Error saving item", err);
		});
};

export const postDeleteItem = (req: Request, res: Response, next: NextFunction) => {
	const id = req.body.itemId;
	Item.deleteOne({
		_id: id,
	})
		.then((result) => {
			console.log("Deleted item", result);
			// res.redirect('/inventory');
			res.status(200).json({ message: "Item deleted successfully" });
		})
		.catch((err) => {
			console.log("Error deleting item", err);
		});
};

export const postEditItem = (req: Request, res: Response, next: NextFunction) => {
	const id = req.body.itemId;

	Item.findById({
		_id: id,
	})
		.then((item) => {
			if (item) {
				item.name = req.body.name;
				item.category = req.body.category;
				item.qty = req.body.qty;
				item.unit = req.body.unit;
				item.lowStockAlert = req.body.lowStockAlert;
				item.buyPriority = req.body.buyPriority;
				item.storageLocation = req.body.storageLocation;
				item.expirationDate = req.body.expirationDate;
				item.price = req.body.price;
				item.preferredSupplier = req.body.preferredSupplier;
				item.notes = req.body.notes;
				item.imageUrl = req.body.imageUrl;
				item.updated = new Date();
				return item.save();
			}
		})
		.then((result) => {
			console.log("Updated item", result);
			res.redirect("/inventory");
		})
		.catch((err) => {
			console.log("Error updating item", err);
		});
};

export const postEditQuantity = (req: Request, res: Response, next: NextFunction) => {
	const id = req.body.itemId;
	const newQty = req.body.newQty;

	Item.findById({
		_id: id,
	})
		.then((item) => {
			if (item) {
				item.qty = newQty;
				return item.save();
			}
		})
		.then((result) => {
			console.log("Updated item", result);
			res.status(200).json({ message: "Item updated successfully" });
		})
		.catch((err) => {
			res.status(500).json({ message: "Error updating item: " + err });
			console.log("Error updating item", err);
		});
};

export default {
	getInvetory,
	getEditItemPage,
	postAddItem,
	postDeleteItem,
	postEditItem,
	postEditQuantity,
};
