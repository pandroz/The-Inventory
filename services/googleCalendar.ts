import { google, calendar_v3 } from "googleapis";
import { getAuthenticatedClient } from "#middleware/googleAuth.js";
import User from "#models/user.js";
import { type GoogleTokens } from "#models/user.js";

type UserDoc = InstanceType<typeof User>;

const getCalendarClient = async (user: UserDoc) => {
	const { client, newTokens } = await getAuthenticatedClient(user.googleTokens);

	if (newTokens) {
		const updatedTokens = {
			...user.googleTokens,
			...newTokens,
			refresh_token: newTokens.refresh_token ?? user.googleTokens?.refresh_token,
		};

		await User.saveTokens(user.id, updatedTokens as GoogleTokens);
	}

	return google.calendar({
		version: "v3",
		auth: client,
	});
};

// CREATE EVENT
export const createEvent = async (user: UserDoc, eventData: calendar_v3.Schema$Event) => {
	const calendar = await getCalendarClient(user);

	return calendar.events.insert({
		calendarId: user.calendarId,
		requestBody: eventData,
	});
};

// UPDATE EVENT
export const updateEvent = async (user: UserDoc, eventId: string, eventData: calendar_v3.Schema$Event) => {
	const calendar = await getCalendarClient(user);

	return calendar.events.update({
		calendarId: user.calendarId,
		eventId,
		requestBody: eventData,
	});
};

// DELETE EVENT
export const deleteEvent = async (user: UserDoc, eventId: string) => {
	const calendar = await getCalendarClient(user);

	return calendar.events.delete({
		calendarId: user.calendarId,
		eventId,
	});
};

// LIST EVENTS
export const listEvents = async (user: UserDoc, syncToken?: string | null) => {
	const calendar = await getCalendarClient(user);

	const params: calendar_v3.Params$Resource$Events$List = {
		calendarId: user.calendarId,
	};

	if (syncToken) {
		params.syncToken = syncToken;
	} else {
		params.singleEvents = true;
		params.orderBy = "startTime";
	}

	return calendar.events.list(params);
};

export default {
	createEvent,
	updateEvent,
	deleteEvent,
	listEvents,
};
