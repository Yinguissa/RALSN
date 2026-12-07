import { Pipe, PipeTransform } from '@angular/core';

// "Aminata Diallo" devient "AD".
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(first: string, last = ''): string {
    return ((first?.[0] ?? '') + (last?.[0] ?? '')).toUpperCase();
  }
}
