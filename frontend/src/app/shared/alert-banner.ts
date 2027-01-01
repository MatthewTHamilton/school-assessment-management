import { Component, effect, inject, signal } from '@angular/core';
import { ApiErrorService } from '../core/api-error.service';

/** Time before the alert begins to fade out. */
const AUTO_HIDE_MS = 5_000;

@Component({
  selector: 'app-alert-banner',
  template: `
    @if (errors.message(); as msg) {
      <div
        class="alert"
        [class.alert--hiding]="hiding()"
        role="alert"
        aria-live="polite"
        (transitionend)="onTransitionEnd($event)"
      >
        <p>{{ msg }}</p>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      position: fixed;
      top: 0;
      right: 0;
      left: var(--sams-sidebar-width, 0);
      z-index: 1000;
      padding: 0.65rem clamp(1.25rem, 3vw, 2.75rem) 0;
      pointer-events: none;
    }
    .alert {
      pointer-events: auto;
      max-width: 1100px;
      margin: 0 auto;
      padding: 0.75rem 1rem;
      border: 1px solid var(--danger-border);
      background: var(--danger-bg);
      color: var(--danger);
      border-radius: 8px;
      box-shadow: var(--shadow-sm);
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity 0.45s ease,
        transform 0.45s ease;
    }
    .alert p {
      margin: 0;
      line-height: 1.45;
    }
    .alert--hiding {
      opacity: 0;
      transform: translateY(-0.4rem);
    }
    @media (max-width: 768px) {
      :host {
        left: 0;
      }
    }
  `,
})
export class AlertBanner {
  protected readonly errors = inject(ApiErrorService);
  protected readonly hiding = signal(false);

  constructor() {
    effect((onCleanup) => {
      const msg = this.errors.message();
      this.hiding.set(false);
      if (!msg) {
        return;
      }

      const timer = setTimeout(() => this.hiding.set(true), AUTO_HIDE_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected onTransitionEnd(event: TransitionEvent): void {
    if (event.propertyName !== 'opacity' || !this.hiding()) {
      return;
    }
    this.errors.clear();
    this.hiding.set(false);
  }
}