import type { UserDocument } from "../models/user.js";
import type { PublicUser } from "../types/public.js";

export function toPublicUser(user: UserDocument): PublicUser {
	const {
		password,
		googleTokens,
		channelId,
		channelExpiry,
		channelRefreshToken,
		...rest
	} = user.toObject();

	return { ...rest, googleConnected: googleTokens !== null };
}