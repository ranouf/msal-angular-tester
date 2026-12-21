import type { Routes } from '@angular/router';
import { MsalGuard } from '@azure/msal-angular';
import { Protected } from './protected';

export const routes: Routes = [
  { path: 'protected', component: Protected, canActivate: [MsalGuard] },
];
