export interface Comment {
  id?: number;
  content: string;
  createdAt?: string;
  taskId?: number;
  authorId?: number;
  author?: { id: number; username: string };
}

export interface CreateCommentRequest {
  content: string;
  taskId: number;
  authorId: number;
}

export interface UpdateCommentRequest {
  content: string;
  taskId: number;
  authorId: number;
}
