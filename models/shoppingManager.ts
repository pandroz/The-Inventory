import { Schema, model } from "mongoose";

interface shoppingListSchema {
	itemName: string;
	itemQty: number;
	item: Schema.Types.ObjectId;
	forceBuy: boolean;
	isBought: boolean;
	userId: Schema.Types.ObjectId;
	createdAt: Date;
	updatedAt: Date;
}

const shoppingListSchema = new Schema<shoppingListSchema>({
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

export default model("ShoppingList", shoppingListSchema);
