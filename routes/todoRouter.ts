import express from 'express';

import todoController from '#controllers/todoController.js';
import { isAuth } from '#middleware/isAuth.js';
import { doubleCsrfProtection } from '#middleware/csrf.js';

const router = express.Router();

// GET
router.get('/', isAuth, todoController.getTodo);

// POST
router.post('/add-todo', isAuth, doubleCsrfProtection, todoController.addTodo);

router.post('/delete-todo', isAuth, doubleCsrfProtection, todoController.deleteTodo);

router.post('/todo-status', isAuth, doubleCsrfProtection, todoController.updateStatus);

router.post('/filter-todos', isAuth, doubleCsrfProtection, todoController.filterTodos);

export default router;