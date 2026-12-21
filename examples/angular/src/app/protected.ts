import { Component } from '@angular/core';

@Component({
  selector: 'app-protected',
  standalone: true,
  template: `<h2>Protected</h2>
    <p>The real MsalGuard allowed this route.</p>`,
})
export class Protected {}
