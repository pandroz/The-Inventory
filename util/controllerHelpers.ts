import type { UserDocument } from "#models/user.js";

export type NoParams = Record<string, string>;
export type MessageBody = { message: string };

type ErrorResponder = {
	status(code: number): { json(body: MessageBody): unknown };
};

export const getUser = (req: { user?: UserDocument }, res: ErrorResponder): UserDocument | null => {
	const user = req.user;

	if (!user?._id) {
		res.status(401).json({ message: "User not authenticated" });
		return null;
	}

	return user;
};