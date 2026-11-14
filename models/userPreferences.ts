import { Schema, model } from 'mongoose';

interface UserSchema {
    userId: Schema.Types.ObjectId,
    language: string,
    dailyReportSubscription: boolean,
    telegramNotifications: boolean,
    emailNotifications: boolean,
    todoReminders: boolean,
    shoppingNotifications: boolean,
    lowStockAlerts: boolean,
    theme: string,
    updatedAt: Date
};

const userSchema = new Schema<UserSchema>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true
    },
    language: {
        type: String,
        default: 'it'
    },
    dailyReportSubscription: {
        type: Boolean,
        default: false
    },
    telegramNotifications: {
        type: Boolean,
        default: false
    },
    emailNotifications: {
        type: Boolean,
        default: false
    },
    todoReminders: {
        type: Boolean,
        default: false
    },
    shoppingNotifications: {
        type: Boolean,
        default: false
    },
    lowStockAlerts: {
        type: Boolean,
        default: false
    },
    theme: {
        type: String,
        default: 'light'
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

userSchema.methods.updatePreferences = function (preferences:any) {
    const { language, emailNotifications, dailyReportSubscription, telegramNotifications, todoReminders, shoppingNotifications, lowStockAlerts, theme } = preferences;

    this.language = language || this.language;
    this.emailNotifications = emailNotifications !== undefined ? emailNotifications === 'on' : false;
    this.dailyReportSubscription = dailyReportSubscription !== undefined ? dailyReportSubscription === 'on' : false;
    this.telegramNotifications = telegramNotifications !== undefined ? telegramNotifications === 'on' : false;
    this.todoReminders = todoReminders !== undefined ? todoReminders === 'on' : false;
    this.shoppingNotifications = shoppingNotifications !== undefined ? shoppingNotifications === 'on' : false;
    this.lowStockAlerts = lowStockAlerts !== undefined ? lowStockAlerts === 'on' : false;
    this.theme = theme || this.theme;
    
    this.updatedAt = Date.now();
    return this.save();
}

// module.exports = model('UserPreferences', userSchema);
export default model('UserPreferences', userSchema);