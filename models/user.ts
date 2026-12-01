import mongoose from "mongoose";

import tgUser from "./tgUser.js";
import userPreferences from "./userPreferences.js";
import { google } from "googleapis";

export interface GoogleTokens {
	access_token?: string;
	refresh_token?: string;
	scope?: string;
	token_type?: string;
	expiry_date?: number;
}

interface UserData {
	username: string;
	email: string;
	name: string;
	lastName: string;
	password: string;
	roles: string[];
	isActive: boolean;
	lastActive: Date;
	phoneNumber: string;
	telegramId: mongoose.Types.ObjectId | null;
	googleTokens: GoogleTokens | null;
	channelId: string | null;
	channelExpiry: Date | null;
	channelRefreshToken: string | null;
	avatar: string;
	isBlocked: boolean;
	userBio: string;
	isVerified: boolean;
	isDeleted: boolean;
	userPreferences: mongoose.Types.ObjectId | null;
	createdAt: Date;
	updatedAt: Date;
	calendarId: string;
}

interface UpdateUserData {
	name?: string;
	lastName?: string;
	email?: string;
	phoneNumber?: string;
	telegramId?: mongoose.Types.ObjectId | null;
	userBio?: string;
}

interface UserMethods {
	setActiveStatus: (activeStatus: boolean) => Promise<UserData>;
	blockUser: () => Promise<UserDocument>;
	unblockUser: () => Promise<UserDocument>;
	deleteUser: () => Promise<UserDocument>;
	restoreUser: () => Promise<UserDocument>;
	verifyUser: () => Promise<UserDocument>;
	updateUser(data: UpdateUserData): Promise<UserDocument>;
}

type UserDocument = mongoose.HydratedDocument<UserData, UserMethods>;

type UserModel = mongoose.Model<UserData, {}, UserMethods, {}, UserDocument> & {
	saveTokens(userId: string, tokens: GoogleTokens): Promise<UserDocument | null>;
	findChannelsExpiringWithin(timeframeMs: number): Promise<UserDocument[]>;
	clearTokens(userId: string): Promise<UserDocument | null>;
	// findByChannelId(channelId: string): Promise<UserDocument | null>;
	// updateSyncToken(userId: string, syncToken: string): Promise<UserDocument | null>;
};

const userSchema = new mongoose.Schema<UserData, UserModel, UserMethods>(
	{
		username: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		name: {
			type: String,
			default: "",
		},
		lastName: {
			type: String,
			default: "",
		},
		password: {
			type: String,
			required: true,
		},
		roles: {
			type: [String],
			required: true,
			default: ["user"],
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		lastActive: {
			type: Date,
			default: Date.now,
		},
		phoneNumber: {
			type: String,
			default: "",
		},
		telegramId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "TgUser",
			strictPopulate: false,
		},
		googleTokens: {
			type: Object,
			default: null,
		},
		channelId: {
			type: String,
			default: null,
		},
		channelExpiry: {
			type: Date,
			default: null,
		},
		channelRefreshToken: {
			type: String,
			default: null,
		},
		avatar: {
			type: String,
			default: "",
		},
		isBlocked: {
			type: Boolean,
			default: false,
		},
		userBio: {
			type: String,
			default: "",
		},
		isVerified: {
			type: Boolean,
			default: false,
		},
		isDeleted: {
			type: Boolean,
			default: false,
		},
		userPreferences: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "UserPreferences",
			strictPopulate: false,
		},
		calendarId: {
			type: String,
			default: "primary",
		},
	},
	{
		timestamps: true,
	},
);

userSchema.method("setActiveStatus", function (activeStatus: boolean) {
	this.isActive = activeStatus;
	this.lastActive = new Date();
	return this.save();
});

userSchema.method("blockUser", function () {
	this.isBlocked = true;
	return this.save();
});

userSchema.method("unblockUser", function () {
	this.isBlocked = false;
	return this.save();
});

userSchema.method("deleteUser", function () {
	this.isDeleted = true;
	return this.save();
});

userSchema.method("restoreUser", function () {
	this.isDeleted = false;
	return this.save();
});

userSchema.method("verifyUser", function () {
	this.isVerified = true;
	return this.save();
});

userSchema.method("updateUser", async function (data: Partial<UpdateUserData>) {
	const { name, lastName, email, phoneNumber, telegramId, userBio } = data;

	this.name = name ?? this.name;
	this.lastName = lastName ?? this.lastName;
	this.email = email ?? this.email;
	this.phoneNumber = phoneNumber ?? this.phoneNumber;
	this.userBio = userBio ?? this.userBio;
	this.telegramId = telegramId ?? this.telegramId;

	return this.save();
});

userSchema.statics.saveTokens = function (userId, tokens) {
	return this.findByIdAndUpdate(
		userId,
		{ $set: { googleTokens: tokens } },
		{
			new: true,
			runValidators: true,
		},
	);
};

userSchema.statics.findChannelsExpiringWithin = function (timeframeMs) {
	const now = new Date();
	const expiryLimit = new Date(now.getTime() + timeframeMs);

	return this.find({
		googleTokens: { $ne: null },
		channelExpiry: {
			$gte: now,
			$lte: expiryLimit,
		},
	});
};

userSchema.statics.clearTokens = function (userId) {
	return this.findByIdAndUpdate(userId, {
		googleTokens: null,
		channelId: null,
		channelExpiry: null,
		channelRefreshToken: null,
	});
};

const User = mongoose.model<UserData, UserModel>("User", userSchema);
export type { UserData, UpdateUserData, UserDocument, UserModel };
export default User;
// export default mongoose.model<userSchema>('User', userSchema) as userModel;
