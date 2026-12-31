import { Component, HostListener, inject } from '@angular/core';
import { ConfirmDialogService } from '../core/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (dialog.state(); as s) {
      @if (s.visible) {
        <div class="overlay" (click)="onBackdrop($event)">
          <div
            class="panel"
            role="alertdialog"
            aria-modal="true"
            [attr.aria-labelledby]="titleId"
            [attr.aria-describedby]="messageId"
            (click)="$event.stopPropagation()"
          >
            <h2 [id]="titleId">{{ s.title }}</h2>
            <p [id]="messageId">{{ s.message }}</p>
            <div class="actions">
              <button type="button" class="btn" (click)="dialog.close(false)">
                {{ s.cancelLabel }}
              </button>
              <button
                type="button"
                class="btn"
                [class.primary]="!s.danger"
                [class.confirm-danger]="s.danger"
                (click)="dialog.close(true)"
              >
                {{ s.confirmLabel }}
              </button>
            </div>
          </div>
        </div>
      }
    }
  `,
  styles: `
    .overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: grid;
      place-items: center;
      padding: 1.25rem;
      background: color-mix(in srgb, var(--text) 28%, transparent);
    }

    .panel {
      width: min(100%, 26rem);
      padding: 1.35rem 1.5rem;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
    }

    h2 {
      margin: 0 0 0.75rem;
      font-size: 1.2rem;
      font-weight: 600;
    }

    p {
      margin: 0 0 1.35rem;
      color: var(--text-muted);
      line-height: 1.55;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.75rem;
    }

    .actions .btn.confirm-danger {
      background: var(--danger-border);
      border-color: var(--danger-border);
      color: #fff;
    }

    .actions .btn.confirm-danger:hover {
      background: var(--danger);
      border-color: var(--danger);
    }
  `,
})
export class ConfirmDialog {
  protected readonly dialog = inject(ConfirmDialogService);
  protected readonly titleId = 'confirm-dialog-title';
  protected readonly messageId = 'confirm-dialog-message';

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.dialog.state().visible) {
      this.dialog.close(false);
    }
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.dialog.close(false);
    }
  }
}