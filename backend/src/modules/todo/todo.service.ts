import { Todo, ITodo } from './todo.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { CreateTodoInput, UpdateTodoInput, TodoQueryInput } from './todo.validation.js';

export class TodoService {
  public static async createTodo(
    userId: string,
    data: CreateTodoInput
  ): Promise<ITodo> {
    const todo = await Todo.create({
      ...data,
      createdBy: userId,
    });
    return todo;
  }

  public static async getTodos(
    userId: string,
    query: TodoQueryInput
  ): Promise<{
    todos: ITodo[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const filter: any = { createdBy: userId };

    if (query.status) {
      filter.status = query.status;
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const [todos, total] = await Promise.all([
      Todo.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Todo.countDocuments(filter),
    ]);

    return {
      todos,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public static async getTodoById(
    userId: string,
    todoId: string
  ): Promise<ITodo> {
    const todo = await Todo.findOne({ _id: todoId, createdBy: userId });
    if (!todo) {
      throw new ApiError(404, 'Todo not found');
    }
    return todo;
  }

  public static async updateTodo(
    userId: string,
    todoId: string,
    data: UpdateTodoInput
  ): Promise<ITodo> {
    const todo = await Todo.findOneAndUpdate(
      { _id: todoId, createdBy: userId },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!todo) {
      throw new ApiError(404, 'Todo not found');
    }

    return todo;
  }

  public static async updateTodoStatus(
    userId: string,
    todoId: string,
    status: 'Pending' | 'Ongoing' | 'Done'
  ): Promise<ITodo> {
    const todo = await Todo.findOneAndUpdate(
      { _id: todoId, createdBy: userId },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!todo) {
      throw new ApiError(404, 'Todo not found');
    }

    return todo;
  }

  public static async deleteTodo(
    userId: string,
    todoId: string
  ): Promise<void> {
    const result = await Todo.findOneAndDelete({
      _id: todoId,
      createdBy: userId,
    });

    if (!result) {
      throw new ApiError(404, 'Todo not found');
    }
  }
}

