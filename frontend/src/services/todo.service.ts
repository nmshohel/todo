import { apiClient } from '@/lib/api-client';
import { Todo, TodoStatus, ApiResponse } from '@/types';

export interface TodoQueryParams {
  status?: TodoStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateTodoPayload {
  title: string;
  description?: string;
  status?: TodoStatus;
}

export interface UpdateTodoPayload {
  title?: string;
  description?: string;
  status?: TodoStatus;
}

export const todoService = {
  async getTodos(params?: TodoQueryParams): Promise<{
    todos: Todo[];
    meta?: { page?: number; limit?: number; total?: number; totalPages?: number };
  }> {
    const res = await apiClient.get<ApiResponse<Todo[]>>('/todos', { params });
    return {
      todos: res.data.data || [],
      meta: res.data.meta,
    };
  },

  async createTodo(data: CreateTodoPayload): Promise<Todo> {
    const res = await apiClient.post<ApiResponse<Todo>>('/todos', data);
    return res.data.data!;
  },

  async updateTodo(id: string, data: UpdateTodoPayload): Promise<Todo> {
    const res = await apiClient.patch<ApiResponse<Todo>>(`/todos/${id}`, data);
    return res.data.data!;
  },

  async updateTodoStatus(id: string, status: TodoStatus): Promise<Todo> {
    const res = await apiClient.patch<ApiResponse<Todo>>(`/todos/${id}/status`, {
      status,
    });
    return res.data.data!;
  },

  async deleteTodo(id: string): Promise<void> {
    await apiClient.delete(`/todos/${id}`);
  },
};

