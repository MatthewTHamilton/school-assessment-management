import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ReferenceApi } from '../../data-access/reference-api';
import { SchoolClassApi } from '../../data-access/school-class-api';
import { AcademicYear } from '../../models/reference';
import { SchoolClassSummary } from '../../models/school-class';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-class-list',
  imports: [RouterLink, FormsModule, PageHeader],
  template: `
    <app-page-header title="Classes" subtitle="Manage teaching groups by year, grade, and subject." />
    <div class="toolbar">
      <label>
        Academic year
        <select [(ngModel)]="selectedYearId" (ngModelChange)="reload()">
          <option [ngValue]="undefined">All years</option>
          @for (y of years(); track y.id) {
            <option [ngValue]="y.id">{{ y.year }}</option>
          }
        </select>
      </label>
      <label class="checkbox">
        <input type="checkbox" [(ngModel)]="includeArchived" (ngModelChange)="reload()" />
        Show archived
      </label>
      <a class="btn primary" routerLink="/classes/new">New class</a>
    </div>
    @if (loading()) {
      <p>Loading…</p>
    } @else {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Year</th>
              <th scope="col">Grade</th>
              <th scope="col">Subject</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (c of classes(); track c.id) {
              <tr [class.archived]="c.isArchived">
                <td><a [routerLink]="['/classes', c.id]">{{ c.name }}</a></td>
                <td>{{ c.academicYear }}</td>
                <td>{{ c.gradeDisplayName }}</td>
                <td>{{ c.subjectName }}</td>
                <td>{{ c.isArchived ? 'Archived' : 'Active' }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5">No classes yet.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: `
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: end;
      margin-bottom: 1.25rem;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font-size: 0.875rem;
    }
  `,
  host: { class: 'block' },
})
export class ClassList implements OnInit {
  private readonly classesApi = inject(SchoolClassApi);
  private readonly reference = inject(ReferenceApi);

  readonly years = signal<AcademicYear[]>([]);
  readonly classes = signal<SchoolClassSummary[]>([]);
  readonly loading = signal(true);
  selectedYearId: number | undefined;
  includeArchived = false;

  ngOnInit(): void {
    void this.init();
  }

  async init(): Promise<void> {
    this.years.set(await firstValueFrom(this.reference.getAcademicYears()));
    await this.reload();
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    const result = await firstValueFrom(
      this.classesApi.list(this.selectedYearId, this.includeArchived),
    );
    this.classes.set(result.items);
    this.loading.set(false);
  }
}