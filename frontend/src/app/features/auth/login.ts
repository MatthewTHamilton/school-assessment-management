import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <main class="login-page">
      <h1>SAMS sign in</h1>
      <p class="hint">Use your school account. Demo admin: admin&#64;sams.local / Admin123!</p>
      <form class="form" (ngSubmit)="submit()">
        <label>
          Email
          <input type="email" name="email" [(ngModel)]="email" required autocomplete="username" />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            [(ngModel)]="password"
            required
            autocomplete="current-password"
          />
        </label>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <div class="actions">
          <button class="btn primary" type="submit" [disabled]="busy()">Sign in</button>
        </div>
      </form>
    </main>
  `,
  styles: `
    .login-page {
      max-width: 28rem;
      margin: 3rem auto;
      padding: 0 1rem;
    }
    h1 {
      margin-bottom: 0.5rem;
    }
    .error {
      color: var(--danger);
      margin: 0;
    }
  `,
})
export class Login implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  readonly error = signal('');
  readonly busy = signal(false);

  async ngOnInit(): Promise<void> {
    await this.auth.init();
    if (this.auth.isAuthenticated()) {
      await this.router.navigateByUrl('/');
    }
  }

  async submit(): Promise<void> {
    this.error.set('');
    this.busy.set(true);
    try {
      await this.auth.login(this.email.trim(), this.password);
    } catch {
      this.error.set('Sign in failed. Check your email and password.');
    } finally {
      this.busy.set(false);
    }
  }
}