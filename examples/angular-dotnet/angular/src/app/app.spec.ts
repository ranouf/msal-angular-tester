import { TestBed } from '@angular/core/testing';
import { provideMsalTesting, MsalTester, createTestAccount } from 'msal-angular-tester';
import { App } from './app';
import { appConfig } from './app.config';

describe('Angular and .NET connected component', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers, provideMsalTesting()],
    });
  });

  it('shows the connected account', () => {
    TestBed.inject(MsalTester).isLoggedIn(
      createTestAccount({ username: 'reader@example.invalid' }),
    );
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('reader@example.invalid');
  });

  it('shows signed-out state', () => {
    TestBed.inject(MsalTester).isLoggedOut();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Signed out');
  });
});
