import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { AssessmentDetail as AssessmentDetailModel } from '../../models/assessment';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-assessment-detail',
  imports: [RouterLink, PageHeader],
  template: `
    @if (item(); as a) {
      <app-page-header [title]="a.name" />
      <p>{{ a.gradeDisplayName }} · {{ a.subjectName }} · {{ a.assessmentTypeName }} · Max {{ a.maxMarks }}</p>
      @if (a.description) {
        <p>{{ a.description }}</p>
      }
      <p class="mono">ID: {{ a.id }}</p>
      <div class="actions actions--page">
        @if (auth.can(Permissions.assessmentsEdit)) {
          <a class="btn" [routerLink]="['/assessments', a.id, 'edit']">Edit</a>
          <button type="button" class="btn" (click)="duplicate()">Duplicate</button>
          @if (!a.isArchived) {
            <button type="button" class="btn danger" (click)="archive()">Archive</button>
          }
        }
      </div>
    }
  `,
  styles: ``,
})
export class AssessmentDetail implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  readonly id = input.required<string>();
  private readonly api = inject(AssessmentApi);
  private readonly confirmDialog = inject(ConfirmDialogService);
  readonly item = signal<AssessmentDetailModel | null>(null);

  ngOnInit(): void {
    void this.reload();
  }

  async reload(): Promise<void> {
    this.item.set(await firstValueFrom(this.api.get(this.id())));
  }

  async duplicate(): Promise<void> {
    const copy = await firstValueFrom(this.api.duplicate(this.id()));
    this.item.set(copy);
  }

  async archive(): Promise<void> {
    const a = this.item();
    if (!a) {
      return;
    }
    const ok = await this.confirmDialog.confirm({
      title: 'Archive assessment',
      message: `Archive ${a.name}? It will be hidden from normal lists and this cannot be undone.`,
      confirmLabel: 'Archive',
      danger: true,
    });
    if (!ok) {
      return;
    }
    await firstValueFrom(this.api.archive(this.id()));
    await this.reload();
  }
}