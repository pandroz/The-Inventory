import { Schema, model } from "mongoose";

interface tgUserSchema {
	telegramId: number;
	username: string;
	firstName: string;
	lastName: string;
	isActive: boolean;
	hasBlockedBot: boolean;
	lastActive: Date;
	createdAt: Date;
}

const tgUserSchema = new Schema<tgUserSchema>({
	telegramId: {
		type: Number,
		required: true,
		unique: true,
	},
	username: String,
	firstName: String,
	lastName: String,
	isActive: {
		type: Boolean,
		default: true,
	},
	hasBlockedBot: {
		type: Boolean,
		default: false,
	},
	lastActive: {
		type: Date,
		default: Date.now,
	},
	createdAt: {
		type: Date,
		default: Date.now,
	},
});

// module.exports = model('TgUser', tgUserSchema);

export default model("TgUser", tgUserSchema);
