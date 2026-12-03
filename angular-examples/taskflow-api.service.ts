import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ApiResponse,
  AuthResponse,
  Comment,
  PaginatedResponse,
  Project,
  Task,
  User,
} from './taskflow.models';

/**
 * Reference Angular service demonstrating how to integrate every TaskFlow API endpoint.
 */
@Injectable({ providedIn: 'root' })
export class TaskflowApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api';

  // -------------------- Auth --------------------

  register(payload: { name: string; email: string; password: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/auth/register`, payload);
  }

  login(payload: { email: string; password: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/auth/login`, payload);
  }

  getMe(): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.baseUrl}/auth/me`);
  }

  // -------------------- Projects --------------------

  getProjects(filters?: {
    search?: string;
    status?: 'active' | 'archived';
    sort?: string;
    page?: number;
    limit?: number;
  }): Observable<PaginatedResponse<Project>> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.sort) params = params.set('sort', filters.sort);
    if (filters?.page) params = params.set('page', filters.page);
    if (filters?.limit) params = params.set('limit', filters.limit);

    return this.http.get<PaginatedResponse<Project>>(`${this.baseUrl}/projects`, { params });
  }

  getProjectById(id: number): Observable<ApiResponse<Project>> {
    return this.http.get<ApiResponse<Project>>(`${this.baseUrl}/projects/${id}`);
  }

  createProject(payload: {
    name: string;
    description?: string;
    status?: 'active' | 'archived';
  }): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(`${this.baseUrl}/projects`, payload);
  }

  updateProject(
    id: number,
    payload: { name: string; description?: string; status?: 'active' | 'archived' }
  ): Observable<ApiResponse<Project>> {
    return this.http.put<ApiResponse<Project>>(`${this.baseUrl}/projects/${id}`, payload);
  }

  patchProject(
    id: number,
    payload: Partial<{ name: string; description: string; status: 'active' | 'archived' }>
  ): Observable<ApiResponse<Project>> {
    return this.http.patch<ApiResponse<Project>>(`${this.baseUrl}/projects/${id}`, payload);
  }

  deleteProject(id: number): Observable<ApiResponse<Project>> {
    return this.http.delete<ApiResponse<Project>>(`${this.baseUrl}/projects/${id}`);
  }

  // -------------------- Tasks & Image Upload --------------------

  getTasksByProject(
    projectId: number,
    filters?: { search?: string; status?: string; priority?: string; page?: number; limit?: number }
  ): Observable<PaginatedResponse<Task>> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.priority) params = params.set('priority', filters.priority);
    if (filters?.page) params = params.set('page', filters.page);
    if (filters?.limit) params = params.set('limit', filters.limit);

    return this.http.get<PaginatedResponse<Task>>(`${this.baseUrl}/projects/${projectId}/tasks`, { params });
  }

  createTaskWithImage(
    projectId: number,
    payload: {
      title: string;
      description?: string;
      status?: 'todo' | 'in_progress' | 'done';
      priority?: 'low' | 'medium' | 'high';
      dueDate?: string;
    },
    imageFile?: File | null
  ): Observable<ApiResponse<Task>> {
    const formData = new FormData();
    formData.append('title', payload.title);
    if (payload.description) formData.append('description', payload.description);
    if (payload.status) formData.append('status', payload.status);
    if (payload.priority) formData.append('priority', payload.priority);
    if (payload.dueDate) formData.append('dueDate', payload.dueDate);
    if (imageFile) formData.append('image', imageFile);

    return this.http.post<ApiResponse<Task>>(`${this.baseUrl}/projects/${projectId}/tasks`, formData);
  }

  updateTaskStatus(id: number, status: 'todo' | 'in_progress' | 'done'): Observable<ApiResponse<Task>> {
    return this.http.patch<ApiResponse<Task>>(`${this.baseUrl}/tasks/${id}/status`, { status });
  }

  uploadTaskImage(id: number, imageFile: File): Observable<ApiResponse<Task>> {
    const formData = new FormData();
    formData.append('image', imageFile);
    return this.http.post<ApiResponse<Task>>(`${this.baseUrl}/tasks/${id}/image`, formData);
  }

  deleteTask(id: number): Observable<ApiResponse<Task>> {
    return this.http.delete<ApiResponse<Task>>(`${this.baseUrl}/tasks/${id}`);
  }

  // -------------------- Comments --------------------

  getComments(taskId: number): Observable<ApiResponse<Comment[]>> {
    return this.http.get<ApiResponse<Comment[]>>(`${this.baseUrl}/tasks/${taskId}/comments`);
  }

  addComment(taskId: number, body: string, authorName?: string): Observable<ApiResponse<Comment>> {
    return this.http.post<ApiResponse<Comment>>(`${this.baseUrl}/tasks/${taskId}/comments`, {
      body,
      ...(authorName ? { authorName } : {}),
    });
  }

  deleteComment(id: number): Observable<ApiResponse<Comment>> {
    return this.http.delete<ApiResponse<Comment>>(`${this.baseUrl}/comments/${id}`);
  }
}
