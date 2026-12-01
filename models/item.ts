import mongoose from "mongoose";

interface ItemData {
	userId: mongoose.Types.ObjectId;
	name: string;
	category: string;
	qty: number;
	unit: string;
	lowStockAlert: number;
	buyPriority: number;
	storageLocation: string;
	expirationDate: Date;
	price: number;
	preferredSupplier: string;
	notes: string;
	imageUrl: string;
	barcode: string;
}

interface UpdateItemData {
	name?: string;
	category?: string;
	qty?: number;
	unit?: string;
	lowStockAlert?: number;
	buyPriority?: number;
	storageLocation?: string;
	expirationDate?: Date;
	price?: number;
	preferredSupplier?: string;
	notes?: string;
	imageUrl?: string;
	barcode?: string;
}

interface ItemMethods {}

type ItemDocument = mongoose.HydratedDocument<ItemData, ItemMethods>;

type ItemModel = mongoose.Model<ItemData, {}, ItemMethods, {}, ItemDocument> & {};

const itemSchema = new mongoose.Schema<ItemData, ItemModel, ItemMethods>(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		name: {
			type: String,
			required: true,
		},
		category: {
			type: String,
			required: false,
		},
		qty: {
			type: Number,
			required: true,
			default: 0,
		},
		unit: {
			type: String,
			required: false,
		},
		lowStockAlert: {
			type: Number,
			required: false,
			default: 0,
		},
		buyPriority: {
			type: Number,
			required: false,
			default: 0,
		},
		storageLocation: {
			type: String,
			required: false,
		},
		expirationDate: {
			type: Date,
			required: false,
		},
		price: {
			type: Number,
			required: false,
			default: 0,
		},
		preferredSupplier: {
			type: String,
			required: false,
		},
		notes: {
			type: String,
			required: false,
		},
		imageUrl: {
			type: String,
			required: false,
			default: "",
		},

		barcode: {
			type: String,
			required: false,
		},
	},
	{
		timestamps: true,
	},
);


const Item = mongoose.model<ItemData, ItemModel>("Item", itemSchema);
export type { ItemData, UpdateItemData, ItemDocument, ItemModel };
export default Item;
// export default mongoose.model("Item", itemSchema);
