import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Task } from '../models/task.models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/tasks`;

  getAll() { return this.http.get<Task[]>(this.apiUrl); }
  getById(id: number) { return this.http.get<Task>(`${this.apiUrl}/${id}`); }
  getUnassigned(projectId: number) {
    return this.http.get<Task[]>(`${this.apiUrl}/unassigned`, { params: new HttpParams().set('projectId', projectId) });
  }
  create(data: Omit<Task, 'id' | 'assignedTo' | 'comments'>) { return this.http.post<Task>(this.apiUrl, data); }
  update(id: number, data: Partial<Task>) { return this.http.put<Task>(`${this.apiUrl}/${id}`, data); }
  delete(id: number) { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
  updateStatus(taskId: number, status: Task['status']) {
    return this.http.put<Task>(`${this.apiUrl}/${taskId}/status`, null, {
      params: new HttpParams().set('status', status)
    });
  }
  assignToProject(taskId: number, projectId: number) {
    return this.http.put<Task>(`${this.apiUrl}/${taskId}/project/${projectId}`, null);
  }
  assignUser(taskId: number, userId: number) {
    return this.http.put<Task>(`${this.apiUrl}/${taskId}/assign/${userId}`, null);
  }
}
