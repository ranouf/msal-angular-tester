import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MsalService } from '@azure/msal-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `<h1>Angular + .NET example</h1>
    <p>{{ accountName() ?? 'Signed out' }}</p>
    <button (click)="login()">Login popup</button>
    <a routerLink="/protected">Protected route</a><router-outlet />`,
})
export class App {
  private readonly msal = inject(MsalService);
  accountName(): string | null {
    return this.msal.instance.getActiveAccount()?.username ?? null;
  }
  login(): void {
    this.msal.loginPopup().subscribe();
  }
}
