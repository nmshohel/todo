import { apiClient } from './api-client';
import { Todo, TodoStatus, TodoQueryParams, ApiResponse } from '@/types';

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
  async getTodos(params?: TodoQueryParams): Promise<Todo[]> {
    const res = await apiClient.get<ApiResponse<any>>('/todos', {
      params,
    });
    const data = res.data.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray(data.todos)) {
      return data.todos;
    }
    return [];
  },

  async createTodo(data: CreateTodoPayload): Promise<Todo> {
    const res = await apiClient.post<ApiResponse<Todo>>('/todos', data);
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to create todo');
    }
    return res.data.data;
  },

  async updateTodo(id: string, data: UpdateTodoPayload): Promise<Todo> {
    const res = await apiClient.patch<ApiResponse<Todo>>(`/todos/${id}`, data);
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update todo');
    }
    return res.data.data;
  },

  async updateTodoStatus(id: string, status: TodoStatus): Promise<Todo> {
    const res = await apiClient.patch<ApiResponse<Todo>>(`/todos/${id}/status`, { status });
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update status');
    }
    return res.data.data;
  },

  async deleteTodo(id: string): Promise<void> {
    await apiClient.delete(`/todos/${id}`);
  },
};
