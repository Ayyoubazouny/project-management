import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Comment, CreateCommentRequest, UpdateCommentRequest } from '../models/comment.models';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/comments`;

  create(data: CreateCommentRequest) { return this.http.post<Comment>(this.apiUrl, data); }
  update(id: number, data: UpdateCommentRequest) { return this.http.put<Comment>(`${this.apiUrl}/${id}`, data); }
  delete(id: number) { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
