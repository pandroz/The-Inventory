import { Schema, model } from "mongoose";

interface itemSchema {
	userId: Schema.Types.ObjectId;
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
	updated: Date;
	createdAt: Date;
}

const itemSchema = new Schema<itemSchema>({
	userId: {
		type: Schema.Types.ObjectId,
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
	updated: {
		type: Date,
		required: false,
	},
	createdAt: {
		type: Date,
		required: false,
		default: Date.now,
	},
});


export default model("Item", itemSchema);
