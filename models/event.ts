import { Schema, model, ObjectId } from "mongoose";

interface eventSchema {
	userId: Schema.Types.ObjectId;
	googleEventId: string;
	calendarId: string;
	title: string;
	description: string;
	location: string;
	start: timestampData;
	end: timestampData;
	isAllDay: boolean;
	source: dataSource;
	status: eventStatus;
	attendees: attendeeData;
	rawGoogleEvent: Schema.Types.Mixed;
}

interface timestampData {
	dateTime: Date;
	date: string;
	timeZone: string;
}

interface attendeeData {
	email: { type: String };
	displayName: { type: String };
	responseStatus: [string];
}

enum dataSource {
	app,
	google,
}

enum eventStatus {
	confirmed,
	tentative,
	cancelled,
}

const eventSchema = new Schema(
	{
		userId: {
			type: Schema.Types.ObjectId,
			ref: "User",
			required: true,
			index: true,
		},
		googleEventId: {
			type: String,
			required: true,
			unique: true,
		},
		calendarId: {
			type: String,
			default: "primary",
		},
		title: {
			type: String,
			required: true,
		},
		description: {
			type: String,
			default: "",
		},
		location: {
			type: String,
			default: "",
		},
		start: {
			dateTime: { type: Date },
			date: { type: String }, // For all-day events
			timeZone: { type: String, default: "UTC" },
		},
		end: {
			dateTime: { type: Date },
			date: { type: String }, // For all-day events
			timeZone: { type: String, default: "UTC" },
		},
		// All-day events use a date string instead of dateTime (e.g. "2026-03-01")
		isAllDay: {
			type: Boolean,
			default: false,
		},
		// Tracks where the event was originally created
		// so you can avoid duplicate syncs
		source: {
			type: String,
			enum: ["app", "google"],
			required: true,
		},

		// Google's sync status — useful when handling webhook notifications
		status: {
			type: String,
			enum: ["confirmed", "tentative", "cancelled"],
			default: "confirmed",
		},

		// Attendees list if you need it
		attendees: [
			{
				email: { type: String },
				displayName: { type: String },
				responseStatus: {
					type: String,
					enum: ["accepted", "declined", "tentative", "needsAction"],
					default: "needsAction",
				},
			},
		],

		// Store the raw Google event payload as a fallback
		// so you don't lose any fields you're not explicitly mapping
		rawGoogleEvent: {
			type: Schema.Types.Mixed,
		},
	},
	{
		timestamps: true, // adds createdAt and updatedAt automatically
	},
);

// Validation to ensure all-day events have date fields and timed events have dateTime fields
eventSchema.pre("validate", function (next) {
	if (this.isAllDay) {
		if (!this.start?.date) throw new Error("[Event Validation] All-day events must have a start.date");
		if (!this.end?.date) throw new Error("[Event Validation] All-day events must have an end.date");
	} else {
		if (!this.start?.dateTime) throw new Error("[Event Validation] Timed events must have a start.dateTime");
		if (!this.end?.dateTime) throw new Error("[Event Validation] Timed events must have an end.dateTime");
	}
});

// Quickly find all events for a user sorted by start date
eventSchema.index({ userId: 1, "start.dateTime": 1 });

eventSchema.methods.deleteEvent = async function () {
	return await this.model("Event").deleteOne({ _id: this._id });
};

export default model("Event", eventSchema);
