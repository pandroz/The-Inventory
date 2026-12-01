import _ from "lodash";
import moment from "moment";
import { isValidObjectId, Types } from "mongoose";
import type { Request, Response } from "express";

import Todo from "#models/todo.js";
import type { TodoData } from "#models/todo.js";
import type { UserData, UserDocument } from "#models/user.js";
import type { PublicTodo, WithMeta } from "#types/public.js";
import { toPlain, toPublicTodo, toPublicUser } from "#mappers/index.js";
import { generateToken } from "#middleware/csrf.js";

const TODO_PER_PAGE = 10;

/* ------------------------------------------------------------------ */
/* Tipi locali del controller                                          */
/* ------------------------------------------------------------------ */

// Il tuo frontend legge `message`, quindi non uso ErrorBody ({ error })
type MessageBody = { message: string };

type TodoListQuery = { page?: string };

// Dal form arrivano stringhe: le date le converte Mongoose
type AddTodoBody = {
	description: string;
	addDescr?: string;
	category?: string;
	priority?: string;
	assignedTo?: string;
	completeBy?: string;
	remindMe?: "on";
	reminderDate?: string;
	recurringPattern?: string;
	recurringStartDate?: string;
	recurringEndDate?: string;
};

type DeleteTodoBody = { todoId?: string };

type UpdateStatusBody = { todoId?: string; done?: boolean | "true" | "false" };

// Whitelist dei filtri accettati dal client
type FilterTodosBody = {
	filter?: {
		category?: unknown;
		priority?: unknown;
		assignedTo?: unknown;
		done?: unknown;
	};
};

type UpdateStatusResponse = MessageBody & { done: boolean; completedOn: string | null };
type FilterTodosResponse = { todos: PublicTodo[] } | MessageBody;

/* ------------------------------------------------------------------ */
/* Helper                                                              */
/* ------------------------------------------------------------------ */

// Accetta qualsiasi Request<...>, e risponde 401 se manca l'utente.
// Il cast serve solo se la tua estensione di Express.Request non tipizza già `user` come UserDocument:
// in quel caso toglilo.
const getUser = (req: Pick<Request, "user">, res: Response<MessageBody>): UserDocument | null => {
	const user = req.user as UserDocument | undefined;

	if (!user?._id) {
		res.status(401).json({ message: "User not authenticated" });
		return null;
	}

	return user;
};

const optionalString = (value: unknown): string | undefined => (typeof value === "string" && value !== "" ? value : undefined);

/* ------------------------------------------------------------------ */
/* Handlers                                                            */
/* ------------------------------------------------------------------ */

// GET
export const getTodo = async (req: Request<object, unknown, unknown, TodoListQuery>, res: Response) => {
	const user = getUser(req, res);
	if (!user) return;

	const csrfToken = generateToken(req as Request, res);

	const parsedPage = typeof req.query.page === "string" ? Number.parseInt(req.query.page, 10) : 1;
	const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

	const [totalToDos, todos] = await Promise.all([
		Todo.countDocuments({ userId: user._id }),
		Todo.find({ userId: user._id })
			.sort({ createdAt: -1 })
			.skip((page - 1) * TODO_PER_PAGE)
			.limit(TODO_PER_PAGE)
			.lean<WithMeta<TodoData>[]>(),
	]);

	res.render("todo/todo", {
		pageTitle: "To Do List",
		path: "/todo",
		searchType: "todo",
		todoAmount: todos.length,
		todos: todos.map(toPublicTodo),
		categories: _.uniq(todos.map((todo) => todo.category)),
		assignees: _.filter(_.uniq(todos.map((todo) => todo.assignedTo)), _.identity),
		moment: moment,
		_: _,
		// Passa dal mapper: nel template non arrivano password né token Google
		user: toPublicUser(toPlain<UserData>(user)),
		csrfToken,
		totalToDos,
		currentPage: page,
		hasNextPage: page * TODO_PER_PAGE < totalToDos,
		hasPrevPage: page > 1,
		nextPage: page + 1,
		prevPage: page - 1,
		lastPage: Math.ceil(totalToDos / TODO_PER_PAGE),
	});
};

export const addTodo = async (req: Request<object, unknown, AddTodoBody>, res: Response<MessageBody>) => {
	const user = getUser(req, res);
	if (!user) return;

	const body = req.body;

	try {
		const todo = new Todo({
			description: body.description,
			addDescr: body.addDescr,
			category: body.category,
			priority: body.priority,
			assignedTo: body.assignedTo,
			completeBy: body.completeBy || null,
			remindMe: body.remindMe === "on",
			reminderDate: body.reminderDate || null,
			recurringPattern: body.recurringPattern,
			recurringStartDate: body.recurringStartDate || null,
			recurringEndDate: body.recurringEndDate || null,
			completedOn: null,
			userId: user._id,
		});

		const result = await todo.save();
		console.log("Saved todo", result);
		res.redirect("/todo");
	} catch (err) {
		console.log("Error saving todo", err);
		res.status(500).json({ message: "Error saving todo" });
	}
};

export const deleteTodo = async (req: Request<object, unknown, DeleteTodoBody>, res: Response<MessageBody>) => {
	const user = getUser(req, res);
	if (!user) return;

	const { todoId } = req.body;
	if (typeof todoId !== "string" || !isValidObjectId(todoId)) {
		return res.status(400).json({ message: "Invalid todo id" });
	}

	// userId nel filtro: un utente può cancellare solo i propri todo
	const result = await Todo.deleteOne({ _id: todoId, userId: user._id });
	if (result.deletedCount === 0) {
		return res.status(404).json({ message: "Todo not found" });
	}

	console.log("Deleted todo", result);
	res.status(200).json({ message: "Todo deleted successfully" });
};

export const updateStatus = async (req: Request<object, unknown, UpdateStatusBody>, res: Response<UpdateStatusResponse | MessageBody>) => {
	const user = getUser(req, res);
	if (!user) return;

	const { todoId } = req.body;
	if (typeof todoId !== "string" || !isValidObjectId(todoId)) {
		return res.status(400).json({ message: "Invalid todo id" });
	}

	// Accetta sia il booleano (JSON) sia la stringa (form)
	const done = req.body.done === true || req.body.done === "true";

	try {
		const todo = await Todo.findOne({ _id: todoId, userId: user._id });
		if (!todo) {
			return res.status(404).json({ message: "Todo not found" });
		}

		todo.done = done;
		todo.completedOn = done ? new Date() : null;
		const result = await todo.save();

		console.log("Updated todo", result);
		res.status(200).json({
			message: "Todo updated successfully",
			done: result.done,
			completedOn: result.completedOn ? moment(result.completedOn).format("L") : null,
		});
	} catch (err) {
		console.log("Error updating todo", err);
		res.status(500).json({ message: "Error updating todo" });
	}
};

export const filterTodos = async (req: Request<object, unknown, FilterTodosBody>, res: Response<FilterTodosResponse>) => {
	const user = getUser(req, res);
	if (!user) return;

	const filter = req.body.filter ?? {};

	// Parto SEMPRE da userId, poi aggiungo solo i campi consentiti e del tipo giusto
	const query: Record<string, string | boolean | Types.ObjectId> = { userId: user._id };

	const category = optionalString(filter.category);
	const priority = optionalString(filter.priority);
	const assignedTo = optionalString(filter.assignedTo);

	if (category) query.category = category;
	if (priority) query.priority = priority;
	if (assignedTo) query.assignedTo = assignedTo;
	if (typeof filter.done === "boolean") query.done = filter.done;

	try {
		const todos = await Todo.find(query).lean<WithMeta<TodoData>[]>();
		res.status(200).json({ todos: todos.map(toPublicTodo) });
	} catch (err) {
		console.log("Error fetching filtered To-Dos", err);
		res.status(500).json({ message: "Error fetching filtered To-Dos" });
	}
};

export default {
	getTodo,
	addTodo,
	deleteTodo,
	updateStatus,
	filterTodos,
};