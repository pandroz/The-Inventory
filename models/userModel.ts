import { Schema, model, connect, Model } from 'mongoose';

import tgUser from './tgUser.js';
import userPreferences from './userPreferences.js';
import { google } from 'googleapis';

export interface userSchema {
    username: string,
    email: string,
    name: string,
    lastName: string,
    password: string,
    roles: [string],
    isActive: Boolean,
    lastActive: Date,
    phoneNumber: string,
    telegramId: Schema.Types.ObjectId,
    googleTokens: Object,
    channelId: string,
    channelExpiry: Date,
    channelRefreshToken: string,
    avatar: string,
    isBlocked: Boolean,
    userBio: string,
    isVerified: Boolean,
    isDeleted: Boolean,
    userPreferences: Schema.Types.ObjectId,
    createdAt: Date,
    updatedAt: Date,
    calendarId: string
}

const userSchema = new Schema<userSchema>({
    username: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    name: {
        type: String,
        default: ''
    },
    lastName: {
        type: String,
        default: ''
    },
    password: {
        type: String,
        required: true
    },
    roles: {
        type: [String],
        required: true,
        default: ['user']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastActive: {
        type: Date,
        default: Date.now
    },
    phoneNumber: {
        type: String,
        default: ''
    },
    telegramId: {
        type: Schema.Types.ObjectId,
        ref: 'TgUser',
        strictPopulate: false
    },
    googleTokens: {
        type: Object,
        default: null
    },
    channelId: {
        type: String,
        default: null
    },
    channelExpiry: {
        type: Date,
        default: null
    },
    channelRefreshToken: {
        type: String,
        default: null
    },
    avatar: {
        type: String,
        default: ''
    },
    isBlocked: {
        type: Boolean,
        default: false
    },
    userBio: {
        type: String,
        default: ''
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    userPreferences: {
        type: Schema.Types.ObjectId,
        ref: 'UserPreferences',
        strictPopulate: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    calendarId: {
        type: String,
        default: 'primary'
    }
});




userSchema.methods.setActiveStatus = function (activeStatus:boolean) {
    this.isActive = activeStatus;
    this.lastActive = Date.now();
    return this.save();
};

userSchema.methods.blockUser = function () {
    this.isBlocked = true;
    return this.save();
};

userSchema.methods.unblockUser = function () {
    this.isBlocked = false;
    return this.save();
}

userSchema.methods.deleteUser = function () {
    this.isDeleted = true;
    return this.save();
}

userSchema.methods.restoreUser = function () {
    this.isDeleted = false;
    return this.save();
}

userSchema.methods.verifyUser = function () {
    this.isVerified = true;
    return this.save();
}

userSchema.methods.updateUser = async function (data:any) {
    const { name, lastName, email, phoneNumber, telegramId, userBio } = data;

    this.name = name || this.name;
    this.lastName = lastName || this.lastName;
    this.email = email || this.email;
    this.phoneNumber = phoneNumber || this.phoneNumber;
    this.userBio = userBio || this.userBio;
    this.telegramId = telegramId || this.telegramId;
    this.updatedAt = Date.now();

    return this.save();
}



userSchema.statics.saveTokens = function (userId, tokens) {
    return this.findByIdAndUpdate(userId, { googleTokens: tokens })
        .then((user:userSchema) => {
            if (!user) {
                console.log('User not found for token saving');
                return null;
            } else {
                return user;
            }
        });
}


userSchema.statics.findChannelsExpiringWithin = function (timeframeMs) {
    const now = Date.now();
    return this.find({
        googleTokens: { $ne: null },
        channelExpiry: { $lte: new Date(now + timeframeMs) }
    });

}

userSchema.statics.clearTokens = function (userId) {
    return this.findByIdAndUpdate(userId, {
        googleTokens: null,
        channelId: null,
        channelExpiry: null,
        channelRefreshToken: null
    });
}

interface userModel extends Model<userSchema> {
    saveTokens: (userId: string, tokens: Object) => Promise<userSchema | null>;
    findChannelsExpiringWithin: (timeframeMs: number) => Promise<userSchema[]>;
    clearTokens: (userId: string) => Promise<userSchema | null>;
    setActiveStatus: (activeStatus: boolean) => Promise<userSchema>;
    blockUser: () => Promise<userSchema>;
    unblockUser: () => Promise<userSchema>;
    deleteUser: () => Promise<userSchema>;
    restoreUser: () => Promise<userSchema>;
    verifyUser: () => Promise<userSchema>;
    updateUser: (data: any) => Promise<userSchema>;
    findByChannelId: (channelId: string) => Promise<userSchema | null>;
    updateSyncToken: (userId: string, syncToken: string) => Promise<userSchema | null>;
}

export default model<userSchema>('User', userSchema) as userModel;