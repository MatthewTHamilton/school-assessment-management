import { Component, inject } from '@angular/core';
import { ApiErrorService } from '../core/api-error.service';

@Component({
  selector: 'app-alert-banner',
  template: `
    @if (errors.message(); as msg) {
      <div class="alert" role="alert" aria-live="polite">
        <p>{{ msg }}</p>
        <button type="button" (click)="errors.clear()">Dismiss</button>
      </div>
    }
  `,
  styles: `
    .alert {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.75rem 1rem;
      margin-bottom: 1rem;
      border: 1px solid var(--danger-border);
      background: var(--danger-bg);
      color: var(--danger);
      border-radius: 6px;
    }
    button {
      border: none;
      background: transparent;
      color: inherit;
      text-decoration: underline;
      cursor: pointer;
    }
  `,
})
export class AlertBanner {
  protected readonly errors = inject(ApiErrorService);
}