import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Project, ProjectProgress } from '../models/project.models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/projects`;

  getAll() { return this.http.get<Project[]>(this.apiUrl); }
  getById(id: number) { return this.http.get<Project>(`${this.apiUrl}/${id}`); }
  getProgress(id: number) { return this.http.get<ProjectProgress>(`${this.apiUrl}/${id}/progress`); }
  create(data: Omit<Project, 'id' | 'tasks'>) { return this.http.post<Project>(this.apiUrl, data); }
  update(id: number, data: Omit<Project, 'id' | 'tasks'>) { return this.http.put<Project>(`${this.apiUrl}/${id}`, data); }
  delete(id: number) { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
