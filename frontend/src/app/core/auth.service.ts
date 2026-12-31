import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthApi } from '../data-access/auth-api';
import { Permission, UserProfile } from '../models/auth';

const TOKEN_KEY = 'sams.accessToken';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);

  private readonly profileSignal = signal<UserProfile | null>(null);
  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  private readonly readySignal = signal(false);

  readonly profile = this.profileSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenSignal());
  readonly isReady = this.readySignal.asReadonly();
  readonly role = computed(() => this.profileSignal()?.role ?? null);

  async init(): Promise<void> {
    const token = this.tokenSignal();
    if (!token) {
      this.readySignal.set(true);
      return;
    }

    try {
      const profile = await firstValueFrom(this.api.me());
      this.profileSignal.set(profile);
    } catch {
      this.clearSession();
    } finally {
      this.readySignal.set(true);
    }
  }

  accessToken(): string | null {
    return this.tokenSignal();
  }

  can(permission: Permission): boolean {
    return this.profileSignal()?.permissions.includes(permission) ?? false;
  }

  /** Reload permissions from the API (e.g. after backend permission changes). */
  async refreshProfile(): Promise<void> {
    if (!this.tokenSignal()) {
      return;
    }

    const profile = await firstValueFrom(this.api.me());
    this.profileSignal.set(profile);
  }

  async login(email: string, password: string): Promise<void> {
    const response = await firstValueFrom(this.api.login(email, password));
    localStorage.setItem(TOKEN_KEY, response.accessToken);
    this.tokenSignal.set(response.accessToken);
    this.profileSignal.set(response.profile);
    await this.navigateHome();
  }

  async logout(): Promise<void> {
    this.clearSession();
    await this.router.navigateByUrl('/login');
  }

  private async navigateHome(): Promise<void> {
    const role = this.profileSignal()?.role;
    if (role === 'Student') {
      await this.router.navigateByUrl('/my-assignments');
      return;
    }
    await this.router.navigateByUrl('/classes');
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
    this.profileSignal.set(null);
  }

  private readStoredToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }
}