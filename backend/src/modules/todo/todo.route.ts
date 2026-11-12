import { Router } from 'express';
import {
  createTodo,
  getTodos,
  getTodoById,
  updateTodo,
  updateTodoStatus,
  deleteTodo,
} from './todo.controller.js';
import {
  createTodoSchema,
  updateTodoSchema,
  updateTodoStatusSchema,
  todoQuerySchema,
} from './todo.validation.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Protect all todo routes
router.use(authMiddleware);

router.post('/', validateRequest({ body: createTodoSchema }), createTodo);
router.get('/', validateRequest({ query: todoQuerySchema }), getTodos);
router.get('/:id', getTodoById);
router.patch('/:id', validateRequest({ body: updateTodoSchema }), updateTodo);
router.patch(
  '/:id/status',
  validateRequest({ body: updateTodoStatusSchema }),
  updateTodoStatus
);
router.delete('/:id', deleteTodo);

export const todoRoutes = router;

