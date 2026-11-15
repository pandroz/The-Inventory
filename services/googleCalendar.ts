import { google } from 'googleapis';
import { getAuthenticatedClient } from '#middleware/googleAuth.js';
import User from '#models/userModel.js';

type UserDoc = InstanceType<typeof User>;

const getCalendarClient = async (user:any) => {
    const { client, newTokens } = await getAuthenticatedClient(user.googleTokens);

    // If tokens were refreshed, persist them so the next call doesn't fail too
    if (newTokens) {
        await User.saveTokens(user.id, newTokens);
    }

    return google.calendar({ version: 'v3', auth: client });
}



// CREATE EVENT
export const createEvent = async (user:UserDoc, eventData:Object) => {
    const calendar = await getCalendarClient(user);
    return await calendar.events.insert({ calendarId: user.calendarId, requestBody: eventData });
};



// UPDATE EVENT
export const updateEvent = async (user:UserDoc, eventId:string, eventData:Object) => {
    const calendar = await getCalendarClient(user);
    return await calendar.events.update({ calendarId: user.calendarId, eventId, requestBody: eventData });
};



// DELETE EVENT
export const deleteEvent = async (user:UserDoc, eventId:string) => {
    const calendar = await getCalendarClient(user);
    return await calendar.events.delete({ calendarId: user.calendarId, eventId });
};



// LIST EVENTS
export const listEvents = async (user: UserDoc, syncToken?: string | null) => {
    const calendar = await getCalendarClient(user);

    const params: Record<string, string | boolean | undefined> = {
        calendarId: user.calendarId,
        singleEvents: true,
        orderBy: 'startTime',
    };

    if (syncToken) {
        params.syncToken = syncToken;
    }

    try {
        return await calendar.events.list(params);
    } catch (err) {
        console.error('Error fetching events:', err);
        throw err;
    }
};

export default { createEvent, updateEvent, deleteEvent, listEvents };