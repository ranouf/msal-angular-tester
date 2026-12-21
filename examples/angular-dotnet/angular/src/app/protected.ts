import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-protected',
  standalone: true,
  template: `<h2>Protected</h2>
    <button (click)="loadPrivate()">Call private API</button>
    <p data-testid="private-result">{{ privateResponse() }}</p>
    <button (click)="loadAdmin()">Call admin API</button>
    <p data-testid="admin-result">{{ adminResponse() }}</p>`,
})
export class Protected {
  private readonly http = inject(HttpClient);
  readonly privateResponse = signal('');
  readonly adminResponse = signal('');
  loadPrivate(): void {
    this.http
      .get('/api/private', { responseType: 'text' })
      .subscribe((value) => this.privateResponse.set(value));
  }
  loadAdmin(): void {
    this.http.get('/api/admin', { responseType: 'text' }).subscribe({
      next: (value) => this.adminResponse.set(value),
      error: (error: HttpErrorResponse) => this.adminResponse.set(`HTTP ${error.status}`),
    });
  }
}
