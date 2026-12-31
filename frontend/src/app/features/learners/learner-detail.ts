import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LearnerApi } from '../../data-access/learner-api';
import { LearnerDetail as LearnerDetailModel } from '../../models/learner';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-learner-detail',
  imports: [RouterLink, PageHeader],
  template: `
    @if (learner(); as l) {
      <app-page-header [title]="l.lastName + ', ' + l.firstName" />
      <p>Student number: {{ l.studentNumber ?? '—' }}</p>
      <div class="actions actions--page">
        @if (auth.can(Permissions.learnersEdit)) {
          <a class="btn" [routerLink]="['/learners', l.id, 'edit']">Edit</a>
          @if (!l.isArchived) {
            <button type="button" class="btn danger" (click)="archive()">Archive</button>
          }
        }
      </div>
    }
  `,
})
export class LearnerDetail implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  readonly id = input.required<string>();
  private readonly api = inject(LearnerApi);
  private readonly confirmDialog = inject(ConfirmDialogService);
  readonly learner = signal<LearnerDetailModel | null>(null);

  ngOnInit(): void {
    void firstValueFrom(this.api.get(this.id())).then((l) => this.learner.set(l));
  }

  async archive(): Promise<void> {
    const l = this.learner();
    if (!l) {
      return;
    }
    const name = `${l.firstName} ${l.lastName}`.trim();
    const ok = await this.confirmDialog.confirm({
      title: 'Archive learner',
      message: `Archive ${name}? They will be removed from their classes, hidden from normal lists, and this cannot be undone.`,
      confirmLabel: 'Archive',
      danger: true,
    });
    if (!ok) {
      return;
    }
    await firstValueFrom(this.api.archive(this.id()));
    const updated = await firstValueFrom(this.api.get(this.id()));
    this.learner.set(updated);
  }
}