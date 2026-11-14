const express = require('express');

const todoController = require('../controllers/todo');
const isAuth = require('../middleware/isAuth');
const { doubleCsrfProtection } = require('../middleware/csrf');

const router = express.Router();

// GET
router.get('/', isAuth, todoController.getTodo);

// POST
router.post('/add-todo', isAuth, doubleCsrfProtection, todoController.addTodo);

router.post('/delete-todo', isAuth, doubleCsrfProtection, todoController.deleteTodo);

router.post('/todo-status', isAuth, doubleCsrfProtection, todoController.updateStatus);

router.post('/filter-todos', isAuth, doubleCsrfProtection, todoController.filterTodos);

module.exports = router;