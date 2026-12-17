import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-protected',
  standalone: true,
  template: `<h2>Protected</h2>
    <button (click)="load()">Call API</button>
    <p>{{ response() }}</p>`,
})
export class Protected {
  private readonly http = inject(HttpClient);
  readonly response = signal('');
  load(): void {
    this.http
      .get('/api/private', { responseType: 'text' })
      .subscribe((value) => this.response.set(value));
  }
}
