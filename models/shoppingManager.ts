import mongoose from "mongoose";

interface ShoppingListData {
	itemName: string;
	itemQty: number;
	item: mongoose.Types.ObjectId;
	forceBuy: boolean;
	isBought: boolean;
	userId: mongoose.Types.ObjectId;
}

interface UpdateShoppingListData {
	itemName?: string;
	itemQty?: number;
	item?: mongoose.Types.ObjectId;
	forceBuy?: boolean;
	isBought?: boolean;
}

interface ShoppingListMethods {}

type ShoppingListDocument = mongoose.HydratedDocument<ShoppingListData, ShoppingListMethods>;

type ShoppingListModel = mongoose.Model<ShoppingListData, {}, ShoppingListMethods, {}, ShoppingListDocument>;

const shoppingListSchema = new mongoose.Schema<ShoppingListData, ShoppingListModel, ShoppingListMethods>(
	{
		itemName: {
			type: String,
			required: true,
		},
		itemQty: {
			type: Number,
			required: true,
		},
		item: {
			type: mongoose.Schema.Types.ObjectId,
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
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		}
	},
	{
		timestamps: true,
	}
);

const ShoppingList = mongoose.model<ShoppingListData, ShoppingListModel>("ShoppingList", shoppingListSchema);
export type { ShoppingListData, UpdateShoppingListData, ShoppingListDocument, ShoppingListModel };
export default ShoppingList;
// export default mongoose.model("ShoppingList", shoppingListSchema);
