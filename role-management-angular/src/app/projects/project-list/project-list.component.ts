import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../../core/services/project.service';
import { ProjectFormComponent } from '../project-form/project-form.component';
import { Project, ProjectProgress } from '../../core/models/project.models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule, MatTooltipModule],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css'
})
export class ProjectListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);
  authService = inject(AuthService);

  projects = signal<Project[]>([]);
  progress = signal<Record<number, ProjectProgress>>({});
  loading = signal(true);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.projectService.getAll().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.loading.set(false);
        if (!projects.length) return;
        const requests = projects.reduce((acc, p) => {
          acc[p.id!] = this.projectService.getProgress(p.id!).pipe(
            catchError(() => of<ProjectProgress>({ todoPercentage: 0, inProgressPercentage: 0, donePercentage: 0, todoCount: 0, inProgressCount: 0, doneCount: 0, totalTasks: 0 }))
          );
          return acc;
        }, {} as Record<number, ReturnType<ProjectService['getProgress']>>);
        forkJoin(requests).subscribe(results =>
          this.progress.set(results as Record<number, ProjectProgress>)
        );
      },
      error: () => this.loading.set(false)
    });
  }

  openCreate() {
    this.dialog.open(ProjectFormComponent, { width: '480px' })
      .afterClosed().subscribe(result => {
        if (result) this.projectService.create(result).subscribe(() => this.load());
      });
  }

  openEdit(project: Project, event: Event) {
    event.stopPropagation();
    this.dialog.open(ProjectFormComponent, { width: '480px', data: project })
      .afterClosed().subscribe(result => {
        if (result) this.projectService.update(project.id!, result).subscribe(() => this.load());
      });
  }

  delete(project: Project, event: Event) {
    event.stopPropagation();
    if (!confirm(`Delete "${project.title}"?`)) return;
    this.projectService.delete(project.id!).subscribe({
      next: () => {
        this.snackBar.open('Project deleted', 'Close', { duration: 3000 });
        this.load();
      }
    });
  }

  navigateTo(id: number) {
    this.router.navigate(['/projects', id]);
  }
}
