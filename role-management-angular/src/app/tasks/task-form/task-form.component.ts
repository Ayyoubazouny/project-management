import { Component, inject, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { ProjectService } from '../../core/services/project.service';
import { Task } from '../../core/models/task.models';
import { Project } from '../../core/models/project.models';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css'
})
export class TaskFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<TaskFormComponent>);
  private projectService = inject(ProjectService);
  data: Task | null = inject(MAT_DIALOG_DATA, { optional: true });

  projects = signal<Project[]>([]);

  form = this.fb.group({
    title: [this.data?.title ?? '', Validators.required],
    description: [this.data?.description ?? ''],
    status: [this.data?.status ?? 'TODO'],
    projectId: [this.data?.project?.id ?? null]
  });

  get isEdit() { return !!this.data?.id; }

  ngOnInit() {
    this.projectService.getAll().subscribe(p => this.projects.set(p));
  }

  submit() {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
