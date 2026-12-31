import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'samsPercent' })
export class PercentPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) {
      return '—';
    }
    return `${value.toFixed(1)}%`;
  }
}