import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { ProjectService } from '../../core/services/project.service';
import { TaskFormComponent } from '../task-form/task-form.component';
import { Task } from '../../core/models/task.models';
import { Project } from '../../core/models/project.models';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    FormsModule, MatTableModule, MatButtonModule, MatIconModule, MatChipsModule,
    MatSelectModule, MatButtonToggleModule, MatProgressBarModule, MatTooltipModule, MatFormFieldModule
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.css'
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  tasks = signal<Task[]>([]);
  projects = signal<Project[]>([]);
  loading = signal(true);

  selectedProjectId = signal<number | null>(null);
  selectedStatus = signal<string>('ALL');

  filteredTasks = computed(() => {
    let list = this.tasks();
    const pid = this.selectedProjectId();
    const status = this.selectedStatus();
    if (pid) list = list.filter(t => t.project?.id === pid);
    if (status !== 'ALL') list = list.filter(t => t.status === status);
    return list;
  });

  readonly displayedColumns = ['title', 'project', 'status', 'assignees', 'comments', 'actions'];

  readonly statusLabel: Record<string, string> = {
    TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done'
  };

  ngOnInit() {
    this.load();
    this.projectService.getAll().subscribe(p => this.projects.set(p));
  }

  load() {
    this.loading.set(true);
    this.taskService.getAll().subscribe({
      next: t => { this.tasks.set(t); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate() {
    this.dialog.open(TaskFormComponent, { width: '500px' })
      .afterClosed().subscribe(result => {
        if (!result) return;
        const { projectId, ...taskData } = result;
        this.taskService.create(taskData).subscribe(task => {
          if (projectId) {
            this.taskService.assignToProject(task.id!, projectId).subscribe(() => this.load());
          } else {
            this.load();
          }
        });
      });
  }

  openEdit(task: Task, event: Event) {
    event.stopPropagation();
    this.dialog.open(TaskFormComponent, { width: '500px', data: task })
      .afterClosed().subscribe(result => {
        if (!result) return;
        const { projectId, ...taskData } = result;
        this.taskService.update(task.id!, taskData).subscribe(() => {
          if (projectId && projectId !== task.project?.id) {
            this.taskService.assignToProject(task.id!, projectId).subscribe(() => this.load());
          } else {
            this.load();
          }
        });
      });
  }

  delete(task: Task, event: Event) {
    event.stopPropagation();
    if (!confirm(`Delete "${task.title}"?`)) return;
    this.taskService.delete(task.id!).subscribe({
      next: () => {
        this.snackBar.open('Task deleted', 'Close', { duration: 3000 });
        this.load();
      }
    });
  }

  navigateTo(id: number) { this.router.navigate(['/tasks', id]); }
}
