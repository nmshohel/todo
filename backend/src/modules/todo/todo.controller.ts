import { Request, Response } from 'express';
import { TodoService } from './todo.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/response.js';

export const createTodo = asyncHandler(async (req: Request, res: Response) => {
  const todo = await TodoService.createTodo(req.user!.id, req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Todo created successfully',
    data: todo,
  });
});

export const getTodos = asyncHandler(async (req: Request, res: Response) => {
  const { todos, meta } = await TodoService.getTodos(req.user!.id, req.query as any);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Todos retrieved successfully',
    data: todos,
    meta,
  });
});

export const getTodoById = asyncHandler(async (req: Request, res: Response) => {
  const todo = await TodoService.getTodoById(req.user!.id, req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Todo retrieved successfully',
    data: todo,
  });
});

export const updateTodo = asyncHandler(async (req: Request, res: Response) => {
  const todo = await TodoService.updateTodo(
    req.user!.id,
    req.params.id,
    req.body
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Todo updated successfully',
    data: todo,
  });
});

export const updateTodoStatus = asyncHandler(async (req: Request, res: Response) => {
  const todo = await TodoService.updateTodoStatus(
    req.user!.id,
    req.params.id,
    req.body.status
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Todo status updated successfully',
    data: todo,
  });
});

export const deleteTodo = asyncHandler(async (req: Request, res: Response) => {
  await TodoService.deleteTodo(req.user!.id, req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Todo deleted successfully',
  });
});

