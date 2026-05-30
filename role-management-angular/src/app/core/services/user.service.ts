import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { UserModel } from '../models/user.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/users`;

  getAll() { return this.http.get<UserModel[]>(this.apiUrl); }
  getById(id: number) { return this.http.get<UserModel>(`${this.apiUrl}/${id}`); }
  getWithoutTask() { return this.http.get<UserModel[]>(`${this.apiUrl}/without-task`); }
  update(id: number, data: Partial<UserModel>) { return this.http.put<UserModel>(`${this.apiUrl}/${id}`, data); }
  delete(id: number) { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
