import _ from "lodash";
import moment from "moment";
import { type ObjectId } from "mongoose";
import { type Request, type Response, type NextFunction } from "express";

import Todo from "#models/todo.js";
import User from "#models/user.js";
import { generateToken } from "#middleware/csrf.js";

type UserDoc = InstanceType<typeof User>;


const TODO_PER_PAGE = 10;

// GET
export const getTodo = async (req: Request, res: Response, next: NextFunction) => {
	const csrfToken = generateToken(req, res);

	let page: number;

	if (checkUser(req, res, next)) {
		const userId = req.user._id as unknown;
        
		if (req.query.page) {
			page = +req.query.page;
		} else {
			page = 1;
		}

		let totalToDos = await Todo.countDocuments({
			userId: userId as ObjectId,
		});

		Todo.find({
			userId: userId as ObjectId,
		})
			.sort({ createdAt: -1 })
			.skip((page - 1) * TODO_PER_PAGE)
			.limit(TODO_PER_PAGE)
			.then((todos) => {
				res.render("todo/todo", {
					pageTitle: "To Do List",
					path: "/todo",
					searchType: "todo",
					todoAmount: todos.length,
					todos: todos,
					categories: _.uniq(todos.map((todo) => todo.category)),
					assignees: _.filter(_.uniq(todos.map((todo) => todo.assignedTo)), _.identity),
					moment: moment,
					_: _,
					user: req.user,
					csrfToken,
					totalToDos,
					currentPage: page,
					hasNextPage: page * TODO_PER_PAGE < totalToDos,
					hasPrevPage: page > 1,
					nextPage: page + 1,
					prevPage: page - 1,
					lastPage: Math.ceil(totalToDos / TODO_PER_PAGE),
				});
			})
			.catch((err) => {
				console.log("Error fetching To-Dos", err);
			});
	}
};

export const addTodo = (req: Request, res: Response, next: NextFunction) => {
	const todo = new Todo({
		description: req.body.description,
		addDescr: req.body.addDescr,
		category: req.body.category,
		priority: req.body.priority,
		assignedTo: req.body.assignedTo,
		completeBy: req.body.completeBy,
		remindMe: req.body.remindMe === "on",
		reminderDate: req.body.reminderDate,
		recurringPattern: req.body.recurringPattern,
		recurringStartDate: req.body.recurringStartDate,
		recurringEndDate: req.body.recurringEndDate,
		completedOn: null,
		userId: req?.user?._id,
		createdAt: new Date(),
	});

	todo.save()
		.then((result) => {
			console.log("Saved todo", result);
			res.redirect("/todo");
		})
		.catch((err) => {
			res.status(500).json({ message: "Error saving todo: " + err });
			console.log("Error saving todo", err);
		});
};

export const deleteTodo = (req: Request, res: Response, next: NextFunction) => {
	const id = req.body.todoId;
	Todo.deleteOne({
		_id: id,
	})
		.then((result) => {
			console.log("Deleted todo", result);
			res.status(200).json({ message: "Todo deleted successfully" });
		})
		.catch((err) => {
			console.log("Error deleting todo", err);
		});
};

export const updateStatus = (req: Request, res: Response, next: NextFunction) => {
	const id = req.body.todoId;
	const done = req.body.done;
	Todo.findById({
		_id: id,
	})
		.then((todo) => {
			if (!todo) {
				throw new Error("Todo not found");
			}
			todo.done = done;
			todo.completedOn = done ? new Date() : null;
			return todo.save();
		})
		.then((result) => {
			if (!result) {
				throw new Error("Todo not found");
			}
			console.log("Updated todo", result);
			res.status(200).json({
				message: "Todo updated successfully",
				done: result.done,
				completedOn: moment(result.completedOn).format("L"),
			});
		})
		.catch((err) => {
			res.status(500).json({ message: "Error updating todo: " + err });
			console.log("Error updating todo", err);
		});
};

export const filterTodos = (req: Request, res: Response, next: NextFunction) => {
	const filter = req.body.filter;
	Todo.find(filter)
		.then((todos) => {
			res.status(200).json({ todos: todos });
		})
		.catch((err) => {
			res.status(500).json({ message: "Error fetching filtered To-Dos: " + err });
			console.log("Error fetching filtered To-Dos", err);
		});
};

const checkUser = (req: Request, res: Response, next: NextFunction): req is Request & { user:UserDoc } => {
	if (!req.user || !req.user._id) {
		res.status(401).json({ message: "User not authenticated" });
		return false;
	} else {
		return true;
	}
};

export default {
	getTodo,
	addTodo,
	deleteTodo,
	updateStatus,
	filterTodos,
};
