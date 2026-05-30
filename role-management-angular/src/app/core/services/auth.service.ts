import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, SignupRequest } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private readonly apiUrl = `${environment.apiUrl}/api/auth`;

  currentUser = signal<AuthResponse | null>(this.loadUser());
  // Tolerates both "ADMIN" and "ROLE_ADMIN" (handles cached tokens from before the role-string fix)
  isAdmin        = computed(() => (this.currentUser()?.roles ?? []).some(r => r === 'ADMIN' || r === 'ROLE_ADMIN'));
  isPM           = computed(() => (this.currentUser()?.roles ?? []).some(r => r === 'PROJECT_MANAGER' || r === 'ROLE_PROJECT_MANAGER'));
  canManageUsers = computed(() => this.isAdmin() || this.isPM());

  private loadUser(): AuthResponse | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const user = localStorage.getItem('auth_user');
    return user ? JSON.parse(user) : null;
  }

  login(credentials: LoginRequest) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signin`, credentials).pipe(
      tap(res => {
        localStorage.setItem('auth_token', res.token);
        localStorage.setItem('auth_user', JSON.stringify(res));
        this.currentUser.set(res);
      })
    );
  }

  signup(data: SignupRequest) {
    return this.http.post<{ message: string }>(`${this.apiUrl}/signup`, data);
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }
}
