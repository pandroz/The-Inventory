import { Schema, model } from "mongoose";

interface shoppingListSchema {
	itemName: String;
	itemQty: Number;
	item: Schema.Types.ObjectId;
	forceBuy: Boolean;
	isBought: Boolean;
	userId: Schema.Types.ObjectId;
	createdAt: Date;
	updatedAt: Date;
}

const shoppingListSchema = new Schema({
	itemName: {
		type: String,
		required: true,
	},
	itemQty: {
		type: Number,
		required: true,
	},
	item: {
		type: Schema.Types.ObjectId,
		ref: "Item",
	},
	forceBuy: {
		type: Boolean,
		required: false,
		default: false,
	},
	isBought: {
		type: Boolean,
		required: false,
		default: false,
	},
	userId: {
		type: Schema.Types.ObjectId,
		ref: "User",
		required: true,
	},
	createdAt: {
		type: Date,
		required: false,
		default: Date.now,
	},
	updatedAt: {
		type: Date,
		required: false,
	},
});

export default model("shoppingList", shoppingListSchema);
