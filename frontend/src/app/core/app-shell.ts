import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AlertBanner } from '../shared/alert-banner';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AlertBanner],
  template: `
    <div class="skip-link"><a href="#main">Skip to main content</a></div>
    <div class="layout">
      <nav class="sidebar" aria-label="Primary">
        <p class="brand">SAMS</p>
        <ul>
          <li><a routerLink="/classes" routerLinkActive="active">Classes</a></li>
          <li><a routerLink="/learners" routerLinkActive="active">Learners</a></li>
          <li><a routerLink="/assessments" routerLinkActive="active">Assessments</a></li>
        </ul>
      </nav>
      <main id="main" class="content">
        <app-alert-banner />
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100vh; }
    .layout { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
    .sidebar { border-right: 1px solid #e0e0e0; padding: 1.5rem 1rem; background: #fafafa; }
    .brand { font-weight: 700; margin: 0 0 1.5rem; }
    ul { list-style: none; margin: 0; padding: 0; }
    a { display: block; padding: 0.5rem 0.75rem; border-radius: 6px; color: inherit; text-decoration: none; }
    a.active, a:hover { background: #e3f2fd; color: #1565c0; }
    .content { padding: 1.5rem clamp(1rem, 3vw, 2.5rem); max-width: 1100px; }
  `,
})
export class AppShell {}