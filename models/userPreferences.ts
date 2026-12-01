import mongoose from "mongoose";

interface UserPreferencesData {
	userId: mongoose.Types.ObjectId;
	language: string | null;
	dailyReportSubscription: boolean;
	telegramNotifications: boolean;
	emailNotifications: boolean;
	todoReminders: boolean;
	shoppingNotifications: boolean;
	lowStockAlerts: boolean;
	theme: string;
}

interface UpdateUserPreferencesData {
	language?: string;
	dailyReportSubscription?: boolean;
	telegramNotifications?: boolean;
	emailNotifications?: boolean;
	todoReminders?: boolean;
	shoppingNotifications?: boolean;
	lowStockAlerts?: boolean;
	theme?: string;
}

interface UserPreferencesMethods {
	updatePreferences: (preferences: UpdateUserPreferencesData) => Promise<UserPreferencesDocument | null>;
}

type UserPreferencesDocument = mongoose.HydratedDocument<UserPreferencesData, UserPreferencesMethods>;

type UserPreferencesModel = mongoose.Model<UserPreferencesData, {}, UserPreferencesMethods, {}, UserPreferencesDocument> & {};

const userPreferencesSchema = new mongoose.Schema<UserPreferencesData, UserPreferencesModel, UserPreferencesMethods>(
	{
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
	},
	{
		timestamps: true,
	},
);

userPreferencesSchema.method("updatePreferences", async function (this: UserPreferencesDocument, preferences: UpdateUserPreferencesData) {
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

	return this.save();
});

const UserPreferences = mongoose.model<UserPreferencesData, UserPreferencesModel>("UserPreferences", userPreferencesSchema);
export type { UserPreferencesData, UpdateUserPreferencesData, UserPreferencesDocument, UserPreferencesModel };
export default UserPreferences;
// module.exports = model('UserPreferences', userSchema);