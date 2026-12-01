import mongoose from "mongoose";

interface TgUserData {
	telegramId: number;
	username: string;
	firstName: string;
	lastName: string;
	isActive: boolean;
	hasBlockedBot: boolean;
	lastActive: Date;
}

interface UpdateTgUserData {
	username?: string;
	firstName?: string;
	lastName?: string;
	isActive?: boolean;
	hasBlockedBot?: boolean;
	lastActive?: Date;
}

interface TgUserMethods {}

type TgUserDocument = mongoose.HydratedDocument<TgUserData, TgUserMethods>;

type TgUserModel = mongoose.Model<TgUserData, {}, TgUserMethods, {}, TgUserDocument> & {};

const tgUserSchema = new mongoose.Schema<TgUserData, TgUserModel, TgUserMethods>(
	{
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
	},
	{
		timestamps: true,
	}
);

const TgUser = mongoose.model<TgUserData, TgUserModel>("TgUser", tgUserSchema);
export type { TgUserData, UpdateTgUserData, TgUserDocument, TgUserModel };
export default TgUser;
// export default model("TgUser", tgUserSchema);
