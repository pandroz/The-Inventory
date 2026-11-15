import { Request, Response } from 'express';
import { listEvents } from '#services/googleCalendar.js';
import Event from '#models/event.js';
import User from '#models/userModel.js';

import _ from 'lodash';




export const handleCalendarWebhook = async (req:Request, res:Response) => {

    console.log('Webhook received');

    // Always acknowledge immediately — Google will retry if you don't
    res.sendStatus(200);

    const resourceState = req.headers['x-goog-resource-state'];
    const channelToken = req.headers['x-goog-channel-token'];

    // Validate the token to make sure the request is from Google
    if (channelToken !== process.env.WEBHOOK_SECRET) {
        console.warn('Invalid webhook token received');
        return;
    }

    // 'sync' is just Google confirming the channel was created — ignore it
    if (resourceState === 'sync') return;

    // 'exists' means something was created/updated/deleted
    if (resourceState === 'exists') {
        try {
            // Find the user this channel belongs to
            // (you stored channelId → userId when registering)
            let channelId = req.headers['x-goog-channel-id'] || '';
            if (_.isArray(channelId)) {
                channelId = channelId[0]; // If it's an array, take the first element
            }
            const user = await User.findOne({ channelId });
            if (!user) return;

            // Use the stored syncToken to only fetch what changed
            const response = await listEvents(user, user.channelRefreshToken);
            const { items, nextSyncToken } = response.data;

            // Save the new syncToken for next time
            if (nextSyncToken) {
                await User.updateOne({ _id: user._id }, { channelRefreshToken: nextSyncToken });
            }

            // Upsert each changed event
            for (const googleEvent of items) {
                await Event.findOneAndUpdate(
                    { googleEventId: googleEvent.id },
                    {
                        userId: user.id,
                        googleEventId: googleEvent.id,
                        title: googleEvent.summary,
                        start: googleEvent.start,
                        end: googleEvent.end,
                        status: googleEvent.status, // 'cancelled' means it was deleted
                        source: 'google',
                        rawGoogleEvent: googleEvent,
                    },
                    { upsert: true, new: true }
                );
            }
        } catch (err) {
            console.error('Webhook sync error:', err);
        }
    }
};

export default { handleCalendarWebhook };