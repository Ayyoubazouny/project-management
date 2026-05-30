import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { UserFormComponent } from '../user-form/user-form.component';
import { UserModel } from '../../core/models/user.models';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatChipsModule, MatProgressBarModule, MatTooltipModule],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css'
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  authService = inject(AuthService);

  users = signal<UserModel[]>([]);
  loading = signal(true);

  // Admin sees all; PM sees employees only (not other PMs or admins)
  filteredUsers = computed(() => {
    const all = this.users();
    if (this.authService.isAdmin()) return all;
    return all.filter(u =>
      u.roles?.some(r => r.replace(/^ROLE_/, '') === 'EMPLOYEE') &&
      !u.roles?.some(r => ['ADMIN', 'PROJECT_MANAGER'].includes(r.replace(/^ROLE_/, '')))
    );
  });

  readonly displayedColumns = ['username', 'email', 'roles', 'actions'];

  // Handle both prefixed (ROLE_ADMIN) and unprefixed (ADMIN) formats
  readonly roleLabel: Record<string, string | undefined> = {
    ADMIN: 'Admin',               ROLE_ADMIN: 'Admin',
    PROJECT_MANAGER: 'Project Manager', ROLE_PROJECT_MANAGER: 'Project Manager',
    EMPLOYEE: 'Employee',         ROLE_EMPLOYEE: 'Employee',
  };

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.userService.getAll().subscribe({
      next: u => { this.users.set(u); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        const msg = err.status === 403
          ? 'Access denied: insufficient permissions to view users.'
          : 'Failed to load users.';
        this.snackBar.open(msg, 'Close', { duration: 5000 });
      }
    });
  }

  openEdit(user: UserModel) {
    this.dialog.open(UserFormComponent, { width: '440px', data: user })
      .afterClosed().subscribe(result => {
        if (!result) return;
        this.userService.update(user.id, result).subscribe({
          next: () => {
            this.snackBar.open('User updated', 'Close', { duration: 3000 });
            this.load();
          },
          error: () => this.snackBar.open('Update failed', 'Close', { duration: 3000 })
        });
      });
  }

  delete(user: UserModel) {
    if (!confirm(`Delete user "${user.username}"?`)) return;
    this.userService.delete(user.id).subscribe({
      next: () => {
        this.snackBar.open('User deleted', 'Close', { duration: 3000 });
        this.load();
      },
      error: () => this.snackBar.open('Delete failed', 'Close', { duration: 3000 })
    });
  }

  isCurrentUser(user: UserModel) {
    return user.id === this.authService.currentUser()?.id;
  }
}
