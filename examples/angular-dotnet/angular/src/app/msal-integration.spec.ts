import {
  provideHttpClient,
  withInterceptorsFromDi,
  HTTP_INTERCEPTORS,
  HttpClient,
} from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import {
  MsalBroadcastService,
  MsalGuard,
  MsalInterceptor,
  MsalService,
  MSAL_GUARD_CONFIG,
  MSAL_INTERCEPTOR_CONFIG,
} from '@azure/msal-angular';
import { InteractionType } from '@azure/msal-browser';
import { firstValueFrom } from 'rxjs';
import { MsalTester, provideMsalTesting } from 'msal-angular-tester';

@Component({ standalone: true, template: 'Private page' })
class PrivatePage {}

describe('real MSAL Angular integration', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideMsalTesting(),
        MsalService,
        MsalBroadcastService,
        MsalGuard,
        { provide: MSAL_GUARD_CONFIG, useValue: { interactionType: InteractionType.Popup } },
        {
          provide: MSAL_INTERCEPTOR_CONFIG,
          useValue: {
            interactionType: InteractionType.Popup,
            protectedResourceMap: new Map([['/api/private', ['api.read']]]),
          },
        },
        { provide: HTTP_INTERCEPTORS, useClass: MsalInterceptor, multi: true },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        provideRouter([{ path: 'private', component: PrivatePage, canActivate: [MsalGuard] }]),
      ],
    }),
  );

  it('allows a protected route for a logged-in account', async () => {
    TestBed.inject(MsalTester).isLoggedIn();
    const navigated = await TestBed.inject(Router).navigateByUrl('/private');
    expect(navigated).toBe(true);
  });

  it('starts popup login for a logged-out account', async () => {
    const service = TestBed.inject(MsalService);
    const login = vi.spyOn(service, 'loginPopup');
    const navigated = await TestBed.inject(Router).navigateByUrl('/private');
    expect(login).toHaveBeenCalled();
    expect(navigated).toBe(true);
  });

  it('adds a token only to protected HTTP requests', async () => {
    const tester = TestBed.inject(MsalTester);
    tester.isLoggedIn();
    tester.acquireTokenSucceeds('signed-by-test-host');
    const http = TestBed.inject(HttpClient);
    const controller = TestBed.inject(HttpTestingController);
    const publicResult = firstValueFrom(http.get('/api/public'));
    const publicRequest = controller.expectOne('/api/public');
    expect(publicRequest.request.headers.has('Authorization')).toBe(false);
    publicRequest.flush({ ok: true });
    await publicResult;
    const privateResult = firstValueFrom(http.get('/api/private'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    const privateRequest = controller.expectOne('/api/private');
    expect(privateRequest.request.headers.get('Authorization')).toBe('Bearer signed-by-test-host');
    privateRequest.flush({ ok: true });
    await privateResult;
    controller.verify();
  });
});
