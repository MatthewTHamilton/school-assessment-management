import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Permissions } from '../models/auth';
import { AlertBanner } from '../shared/alert-banner';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { AuthService } from './auth.service';
import { PALETTE_OPTIONS, ThemeService } from './theme.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AlertBanner, ConfirmDialog],
  template: `
    <div class="skip-link">
      <a href="#main">Skip to main content</a>
    </div>
    <div class="layout">
      <nav class="sidebar" aria-label="Primary">
        <p class="brand">SAMS</p>
        <ul class="nav">
          @if (auth.can(Permissions.classesView)) {
            <li><a routerLink="/classes" routerLinkActive="active">Classes</a></li>
          }
          @if (auth.can(Permissions.learnersView)) {
            <li><a routerLink="/learners" routerLinkActive="active">Learners</a></li>
          }
          @if (auth.can(Permissions.assessmentsView)) {
            <li><a routerLink="/assessments" routerLinkActive="active">Assessments</a></li>
          }
          @if (auth.can(Permissions.assignmentsView) && auth.role() === 'Student') {
            <li><a routerLink="/my-assignments" routerLinkActive="active">My assignments</a></li>
          }
          @if (auth.can(Permissions.usersView)) {
            <li><a routerLink="/users" routerLinkActive="active">Users</a></li>
          }
        </ul>
        @if (auth.profile(); as user) {
          <p class="user">
            {{ user.displayName }}
            <span class="user-role">{{ user.role }}</span>
          </p>
          <button type="button" class="btn sign-out" (click)="auth.logout()">Sign out</button>
        }

        <section class="theme-panel" aria-labelledby="appearance-heading">
          <h2 id="appearance-heading">Appearance</h2>
          <button
            type="button"
            class="btn mode-toggle"
            (click)="theme.toggleMode()"
            [attr.aria-pressed]="theme.mode() === 'dark'"
          >
            {{ theme.mode() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode' }}
          </button>

          <fieldset class="palettes">
            <legend>Accent colour</legend>
            <div class="swatches">
              @for (p of palettes; track p.id) {
                <button
                  type="button"
                  class="swatch"
                  [class.selected]="theme.palette() === p.id"
                  [attr.data-palette]="p.id"
                  [attr.aria-pressed]="theme.palette() === p.id"
                  [attr.aria-label]="p.label + ': ' + p.hint"
                  [title]="p.hint"
                  (click)="theme.setPalette(p.id)"
                >
                  <span class="swatch-dot"></span>
                  <span class="swatch-label">{{ p.label }}</span>
                </button>
              }
            </div>
          </fieldset>
        </section>
      </nav>
      <main id="main" class="content">
        <router-outlet />
      </main>
    </div>
    <app-alert-banner />
    <app-confirm-dialog />
  `,
  styles: `
    :host {
      --sams-sidebar-width: 260px;
      display: block;
      min-height: 100vh;
    }
    .skip-link a {
      position: absolute;
      left: -9999px;
    }
    .skip-link a:focus {
      left: 1rem;
      top: 1rem;
      background: var(--bg-surface);
      padding: 0.5rem 1rem;
      z-index: 10;
      border-radius: 6px;
      box-shadow: var(--shadow-sm);
    }
    .layout {
      display: grid;
      grid-template-columns: minmax(220px, 260px) 1fr;
      min-height: 100vh;
    }
    .sidebar {
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--border);
      padding: 1.5rem 1rem;
      background: var(--bg-sidebar);
    }
    .brand {
      font-weight: 700;
      margin: 0 0 1.25rem;
      font-size: 1.15rem;
      letter-spacing: 0.06em;
      color: var(--accent-strong);
    }
    .nav {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      flex: 1;
    }
    .nav a {
      display: block;
      padding: 0.55rem 0.75rem;
      border-radius: 8px;
      color: var(--text);
      text-decoration: none;
    }
    .nav a.active,
    .nav a:hover {
      background: var(--nav-active-bg);
      color: var(--accent-strong);
    }
    .content {
      padding: 2rem clamp(1.25rem, 3vw, 2.75rem) 2.5rem;
      max-width: 1100px;
    }
    .user {
      margin: 1.25rem 0 0.5rem;
      font-size: 0.875rem;
      line-height: 1.4;
    }
    .user-role {
      display: block;
      color: var(--text-muted);
      font-size: 0.8rem;
    }
    .sign-out {
      width: 100%;
      margin-bottom: 0.5rem;
    }
    .theme-panel {
      margin-top: auto;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
    }
    .theme-panel h2 {
      margin: 0 0 0.65rem;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }
    .mode-toggle {
      width: 100%;
      margin-bottom: 1rem;
    }
    .palettes {
      border: none;
      margin: 0;
      padding: 0;
    }
    .palettes legend {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 0.35rem;
    }
    .swatches {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .swatch {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.35rem 0.45rem;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg-surface);
      cursor: pointer;
      font: inherit;
      font-size: 0.8rem;
      color: var(--text);
    }
    .swatch.selected {
      border-color: var(--accent);
      box-shadow: inset 0 0 0 1px var(--accent);
    }
    .swatch-dot {
      width: 0.75rem;
      height: 0.75rem;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .swatch[data-palette='teal'] .swatch-dot {
      background: #0d9488;
    }
    .swatch[data-palette='indigo'] .swatch-dot {
      background: #4f46e5;
    }
    .swatch[data-palette='forest'] .swatch-dot {
      background: #2d6a4f;
    }
    .swatch[data-palette='amber'] .swatch-dot {
      background: #d97706;
    }
    @media (max-width: 768px) {
      :host {
        --sams-sidebar-width: 0px;
      }
      .layout {
        grid-template-columns: 1fr;
      }
      .nav {
        flex-direction: row;
        flex-wrap: wrap;
        flex: none;
      }
      .theme-panel {
        margin-top: 1rem;
      }
    }
  `,
})
export class AppShell {
  protected readonly theme = inject(ThemeService);
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  protected readonly palettes = PALETTE_OPTIONS;
}