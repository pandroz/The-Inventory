import mongoose from "mongoose";

interface UserPreferencesData {
	userId: mongoose.Schema.Types.ObjectId;
	language: string;
	dailyReportSubscription: boolean;
	telegramNotifications: boolean;
	emailNotifications: boolean;
	todoReminders: boolean;
	shoppingNotifications: boolean;
	lowStockAlerts: boolean;
	theme: string;
	updatedAt: Date;
}

interface UserPreferencesMethods {
	updatePreferences: (preferences: Partial<UserPreferencesData>) => Promise<UserPreferencesData | null>;
}

type UserPreferencesDocument = mongoose.HydratedDocument<UserPreferencesData, UserPreferencesMethods>;

const userPreferencesSchema = new mongoose.Schema<
	UserPreferencesData,
	mongoose.Model<UserPreferencesData, {}, UserPreferencesMethods>,
	UserPreferencesMethods
>({
	userId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: "User",
		required: true,
		unique: true,
		index: true,
	},
	language: {
		type: String,
		default: "it",
	},
	dailyReportSubscription: {
		type: Boolean,
		default: false,
	},
	telegramNotifications: {
		type: Boolean,
		default: false,
	},
	emailNotifications: {
		type: Boolean,
		default: false,
	},
	todoReminders: {
		type: Boolean,
		default: false,
	},
	shoppingNotifications: {
		type: Boolean,
		default: false,
	},
	lowStockAlerts: {
		type: Boolean,
		default: false,
	},
	theme: {
		type: String,
		default: "light",
	},
	updatedAt: {
		type: Date,
		default: Date.now,
	},
});

userPreferencesSchema.method("updatePreferences", async function (this: UserPreferencesDocument, preferences: Partial<UserPreferencesData>) {
	const {
		language,
		emailNotifications,
		dailyReportSubscription,
		telegramNotifications,
		todoReminders,
		shoppingNotifications,
		lowStockAlerts,
		theme,
	} = preferences;

	this.language = language ?? this.language;
	this.emailNotifications = emailNotifications ?? this.emailNotifications;
	this.dailyReportSubscription = dailyReportSubscription ?? this.dailyReportSubscription;
	this.telegramNotifications = telegramNotifications ?? this.telegramNotifications;
	this.todoReminders = todoReminders ?? this.todoReminders;
	this.shoppingNotifications = shoppingNotifications ?? this.shoppingNotifications;
	this.lowStockAlerts = lowStockAlerts ?? this.lowStockAlerts;
	this.theme = theme ?? this.theme;

	this.updatedAt = new Date(Date.now());
	return this.save();
});

// module.exports = model('UserPreferences', userSchema);
const UserPreferences = mongoose.model<UserPreferencesData, mongoose.Model<UserPreferencesData, {}, UserPreferencesMethods>>(
	"UserPreferences",
	userPreferencesSchema,
);
export default UserPreferences;
