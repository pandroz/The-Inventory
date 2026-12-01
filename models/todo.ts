import mongoose from "mongoose";

interface TodoData {
	description: string;
	addDescr: string | null;
	done: boolean;
	priority: string | null;
	category: string | null;
	completeBy: Date | null;
	completedOn: Date | null;
	recurringPattern: string | null;
	recurringStartDate: Date | null;
	recurringEndDate: Date | null;
	remindMe: boolean;
	reminderDate: Date | null;
	assignedTo: string | null;
	userId: mongoose.Types.ObjectId;
}

interface UpdateTodoData {
	description?: string;
	addDescr?: string | null;
	done?: boolean;
	priority?: string | null;
	category?: string | null;
	completeBy?: Date | null;
	completedOn?: Date | null;
	recurringPattern?: string | null;
	recurringStartDate?: Date | null;
	recurringEndDate?: Date | null;
	remindMe?: boolean;
	reminderDate?: Date | null;
	assignedTo?: string | null;
}

interface TodoMethods {
	
}

type TodoDocument = mongoose.HydratedDocument<TodoData, TodoMethods>;

type TodoModel = mongoose.Model<TodoData, {}, TodoMethods, {}, TodoDocument> & {
};

const todoSchema = new mongoose.Schema<TodoData, TodoModel, TodoMethods>(
	{
		description: {
			type: String,
			required: true,
		},
		addDescr: {
			type: String,
			required: false,
		},
		done: {
			type: Boolean,
			default: false,
		},
		priority: {
			type: String,
			required: false,
		},
		category: {
			type: String,
			required: false,
		},
		completeBy: {
			type: Date,
			required: false,
			default: null,
		},
		completedOn: {
			type: Date,
			required: false,
			default: null,
		},
		recurringPattern: {
			type: String,
			required: false,
		},
		recurringStartDate: {
			type: Date,
			required: false,
			default: null,
		},
		recurringEndDate: {
			type: Date,
			required: false,
			default: null,
		},
		remindMe: {
			type: Boolean,
			required: false,
			default: false,
		},
		reminderDate: {
			type: Date,
			required: false,
			default: null,
		},
		assignedTo: {
			type: String,
			required: false,
		},
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
	},
	{
		timestamps: true,
	}
);

const ToDo = mongoose.model<TodoData, TodoModel>("ToDo", todoSchema);
export type { TodoData, UpdateTodoData, TodoDocument, TodoModel };
export default ToDo;
// export default model("Todo", todoSchema);
