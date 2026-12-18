import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MsalService } from '@azure/msal-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `<h1>MSAL Angular tester example</h1>
    <button (click)="login()">Login popup</button><a routerLink="/protected">Protected route</a
    ><router-outlet />`,
})
export class App {
  private readonly msal = inject(MsalService);
  login(): void {
    this.msal.loginPopup().subscribe();
  }
}
