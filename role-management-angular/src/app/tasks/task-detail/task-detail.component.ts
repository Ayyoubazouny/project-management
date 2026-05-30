import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { TaskService } from '../../core/services/task.service';
import { UserService } from '../../core/services/user.service';
import { CommentService } from '../../core/services/comment.service';
import { AuthService } from '../../core/services/auth.service';
import { TaskFormComponent } from '../task-form/task-form.component';
import { Task } from '../../core/models/task.models';
import { Comment } from '../../core/models/comment.models';
import { UserModel } from '../../core/models/user.models';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [
    RouterLink, FormsModule, ReactiveFormsModule, DatePipe,
    MatCardModule, MatButtonModule, MatIconModule, MatChipsModule,
    MatButtonToggleModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatProgressBarModule, MatTooltipModule, MatDividerModule
  ],
  templateUrl: './task-detail.component.html',
  styleUrl: './task-detail.component.css'
})
export class TaskDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private taskService = inject(TaskService);
  private userService = inject(UserService);
  private commentService = inject(CommentService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  task = signal<Task | null>(null);
  allUsers = signal<UserModel[]>([]);
  loading = signal(true);
  selectedUserId = signal<number | null>(null);
  editingCommentId = signal<number | null>(null);

  commentForm = this.fb.group({ content: ['', Validators.required] });
  editCommentForm = this.fb.group({ content: ['', Validators.required] });

  readonly statusLabel: Record<string, string> = {
    TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done'
  };

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadTask(id);
    if (this.authService.canManageUsers()) {
      this.userService.getAll().subscribe(u => this.allUsers.set(u));
    }
  }

  loadTask(id: number) {
    this.loading.set(true);
    this.taskService.getById(id).subscribe({
      next: t => { this.task.set(t); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onStatusChange(status: string) {
    const t = this.task();
    if (!t?.id) return;
    this.taskService.updateStatus(t.id, status as Task['status']).subscribe(updated => {
      this.task.set({ ...t, status: updated.status });
      this.snackBar.open('Status updated', 'Close', { duration: 2000 });
    });
  }

  openEdit() {
    const t = this.task();
    if (!t) return;
    this.dialog.open(TaskFormComponent, { width: '500px', data: t })
      .afterClosed().subscribe(result => {
        if (!result) return;
        const { projectId, ...taskData } = result;
        this.taskService.update(t.id!, taskData).subscribe(() => this.loadTask(t.id!));
      });
  }

  assignUser() {
    const uid = this.selectedUserId();
    const t = this.task();
    if (!uid || !t?.id) return;
    this.taskService.assignUser(t.id, uid).subscribe(updated => {
      this.task.set(updated);
      this.selectedUserId.set(null);
      this.snackBar.open('User assigned', 'Close', { duration: 2000 });
    });
  }

  submitComment() {
    if (this.commentForm.invalid) return;
    const t = this.task();
    const user = this.authService.currentUser();
    if (!t?.id || !user) return;
    this.commentService.create({
      content: this.commentForm.value.content!,
      taskId: t.id,
      authorId: user.id
    }).subscribe(comment => {
      this.task.update(task => task ? { ...task, comments: [...(task.comments ?? []), comment] } : task);
      this.commentForm.reset();
    });
  }

  startEditComment(comment: Comment) {
    this.editingCommentId.set(comment.id!);
    this.editCommentForm.setValue({ content: comment.content });
  }

  cancelEditComment() {
    this.editingCommentId.set(null);
    this.editCommentForm.reset();
  }

  saveEditComment(comment: Comment) {
    if (this.editCommentForm.invalid) return;
    const t = this.task();
    if (!t?.id) return;
    this.commentService.update(comment.id!, {
      content: this.editCommentForm.value.content!,
      taskId: t.id,
      authorId: comment.author?.id ?? this.authService.currentUser()!.id
    }).subscribe(updated => {
      this.task.update(task => task ? {
        ...task,
        comments: task.comments?.map(c => c.id === updated.id ? updated : c)
      } : task);
      this.editingCommentId.set(null);
    });
  }

  deleteComment(commentId: number) {
    if (!confirm('Delete this comment?')) return;
    this.commentService.delete(commentId).subscribe(() => {
      this.task.update(task => task ? {
        ...task,
        comments: task.comments?.filter(c => c.id !== commentId)
      } : task);
    });
  }

  isOwnComment(comment: Comment) {
    return comment.author?.id === this.authService.currentUser()?.id;
  }

  goBack() { this.router.navigate(['/tasks']); }
}
