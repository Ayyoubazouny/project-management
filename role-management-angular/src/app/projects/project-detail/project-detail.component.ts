import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../../core/services/project.service';
import { ProjectFormComponent } from '../project-form/project-form.component';
import { Project, ProjectProgress } from '../../core/models/project.models';
import { Task } from '../../core/models/task.models';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule, MatProgressSpinnerModule, MatListModule, MatChipsModule, MatTooltipModule],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css'
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  project = signal<Project | null>(null);
  progress = signal<ProjectProgress | null>(null);
  loading = signal(true);

  readonly statuses: Task['status'][] = ['TODO', 'IN_PROGRESS', 'DONE'];

  readonly statusLabel: Record<Task['status'], string> = {
    TODO: 'To Do',
    IN_PROGRESS: 'In Progress',
    DONE: 'Done'
  };

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({
      project: this.projectService.getById(id),
      progress: this.projectService.getProgress(id)
    }).subscribe({
      next: ({ project, progress }) => {
        this.project.set(project);
        this.progress.set(progress);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  tasksByStatus(status: Task['status']) {
    return this.project()?.tasks?.filter(t => t.status === status) ?? [];
  }

  openEdit() {
    const p = this.project();
    if (!p) return;
    this.dialog.open(ProjectFormComponent, { width: '480px', data: p })
      .afterClosed().subscribe(result => {
        if (!result) return;
        this.projectService.update(p.id!, result).subscribe(updated => {
          this.project.set({ ...updated, tasks: p.tasks });
          this.snackBar.open('Project updated', 'Close', { duration: 3000 });
        });
      });
  }

  goBack() { this.router.navigate(['/projects']); }
}
