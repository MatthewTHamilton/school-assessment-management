import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <header class="page-header">
      <h1>{{ title() }}</h1>
      @if (subtitle()) {
        <p class="subtitle">{{ subtitle() }}</p>
      }
    </header>
  `,
  styles: `
    .page-header {
      margin-bottom: 1.75rem;
    }
    h1 {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 600;
    }
    .subtitle {
      margin: 0.35rem 0 0;
      color: var(--text-muted);
    }
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
}