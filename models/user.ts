import mongoose from 'mongoose';

import tgUser from './tgUser.js';
import userPreferences from './userPreferences.js';
import { google } from 'googleapis';

export interface UserData  {
    username: string,
    email: string,
    name: string,
    lastName: string,
    password: string,
    roles: [string],
    isActive: boolean,
    lastActive: Date,
    phoneNumber: string,
    telegramId: mongoose.Schema.Types.ObjectId,
    googleTokens: Object,
    channelId: string,
    channelExpiry: Date,
    channelRefreshToken: string,
    avatar: string,
    isBlocked: boolean,
    userBio: string,
    isVerified: boolean,
    isDeleted: boolean,
    userPreferences: mongoose.Schema.Types.ObjectId,
    createdAt: Date,
    updatedAt: Date,
    calendarId: string
}

interface UserMethods {
    saveTokens: (userId: string, tokens: Object) => Promise<UserData | null>;
    findChannelsExpiringWithin: (timeframeMs: number) => Promise<UserData[]>;
    clearTokens: (userId: string) => Promise<UserData | null>;
    setActiveStatus: (activeStatus: boolean) => Promise<UserData>;
    blockUser: () => Promise<UserData>;
    unblockUser: () => Promise<UserData>;
    deleteUser: () => Promise<UserData>;
    restoreUser: () => Promise<UserData>;
    verifyUser: () => Promise<UserData>;
    updateUser(data: Partial<UserData>): Promise<UserData>;
    findByChannelId: (channelId: string) => Promise<UserData | null>;
    updateSyncToken: (userId: string, syncToken: string) => Promise<UserData | null>;
}


type UserDocument = mongoose.HydratedDocument<UserData, UserMethods>;


const userSchema = new mongoose.Schema<UserData, mongoose.Model<UserData, {}, UserMethods>, UserMethods>({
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
        type: mongoose.Schema.Types.ObjectId,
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
        type: mongoose.Schema.Types.ObjectId,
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




userSchema.method("setActiveStatus", function (activeStatus:boolean) {
    this.isActive = activeStatus;
    this.lastActive = new Date(Date.now());
    return this.save();
});

userSchema.method("blockUser", function () {
    this.isBlocked = true;
    return this.save();
});

userSchema.method("unblockUser", function () {
    this.isBlocked = false;
    return this.save();
})

userSchema.method("deleteUser", function () {
    this.isDeleted = true;
    return this.save();
})

userSchema.method("restoreUser", function () {
    this.isDeleted = false;
    return this.save();
})

userSchema.method("verifyUser", function () {
    this.isVerified = true;
    return this.save();
})

userSchema.method("updateUser", async function (data: Partial<UserData>) {
    const { name, lastName, email, phoneNumber, telegramId, userBio } = data;

    this.name = name || this.name;
    this.lastName = lastName || this.lastName;
    this.email = email || this.email;
    this.phoneNumber = phoneNumber || this.phoneNumber;
    this.userBio = userBio || this.userBio;
    this.telegramId = telegramId || this.telegramId;
    this.updatedAt = new Date(Date.now());

    return this.save();
});



userSchema.statics.saveTokens = function (userId, tokens) {
    return this.findByIdAndUpdate(userId, { googleTokens: tokens })
        .then((user) => {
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

const User = mongoose.model<UserData, mongoose.Model<UserData, {}, UserMethods>>("User", userSchema);
export default User;
// export default mongoose.model<userSchema>('User', userSchema) as userModel;
