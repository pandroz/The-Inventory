import type { Types } from "mongoose";
import type { UserData } from "../models/user.js";

// Oggetto "lean": plain object, senza metodi di Document
export type WithId<T> = T & { _id: Types.ObjectId };
export type UserLean = WithId<UserData>;

// Quello che puoi esporre al client (niente password o token Google)
export type PublicUser = Omit<
	UserData,
	"password" | "googleTokens" | "channelId" | "channelRefreshToken" | "channelExpiry"
>;