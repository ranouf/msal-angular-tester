import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import type { ApplicationConfig } from '@angular/core';
import {
  MsalBroadcastService,
  MsalGuard,
  MsalInterceptor,
  MsalService,
  MSAL_GUARD_CONFIG,
  MSAL_INTERCEPTOR_CONFIG,
} from '@azure/msal-angular';
import { InteractionType } from '@azure/msal-browser';
import { authProviders } from './auth.providers';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    ...authProviders,
    MsalService,
    MsalBroadcastService,
    MsalGuard,
    { provide: MSAL_GUARD_CONFIG, useValue: { interactionType: InteractionType.Popup } },
    {
      provide: MSAL_INTERCEPTOR_CONFIG,
      useValue: {
        interactionType: InteractionType.Popup,
        protectedResourceMap: new Map([
          ['/api/private', ['api.read']],
          ['/api/admin', ['api.read']],
        ]),
      },
    },
    { provide: HTTP_INTERCEPTORS, useClass: MsalInterceptor, multi: true },
    provideHttpClient(withInterceptorsFromDi()),
    provideRouter(routes),
  ],
};
