import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Project } from '../../core/models/project.models';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './project-form.component.html',
  styleUrl: './project-form.component.css'
})
export class ProjectFormComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ProjectFormComponent>);
  data: Project | null = inject(MAT_DIALOG_DATA, { optional: true });

  form = this.fb.group({
    title: [this.data?.title ?? '', Validators.required],
    description: [this.data?.description ?? '']
  });

  get isEdit() { return !!this.data?.id; }

  submit() {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
