import { Injectable, signal } from '@angular/core';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export type ConfirmDialogState =
  | { visible: false }
  | ({ visible: true } & Required<Pick<ConfirmDialogOptions, 'title' | 'message'>> &
      Pick<ConfirmDialogOptions, 'confirmLabel' | 'cancelLabel' | 'danger'>);

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly state = signal<ConfirmDialogState>({ visible: false });

  private resolveFn: ((value: boolean) => void) | null = null;

  confirm(options: ConfirmDialogOptions): Promise<boolean> {
    if (this.resolveFn) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      this.resolveFn = resolve;
      this.state.set({
        visible: true,
        title: options.title,
        message: options.message,
        confirmLabel: options.confirmLabel ?? 'Confirm',
        cancelLabel: options.cancelLabel ?? 'Cancel',
        danger: options.danger ?? false,
      });
    });
  }

  close(confirmed: boolean): void {
    const resolve = this.resolveFn;
    this.resolveFn = null;
    this.state.set({ visible: false });
    resolve?.(confirmed);
  }
}