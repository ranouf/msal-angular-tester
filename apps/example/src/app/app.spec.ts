import { TestBed } from '@angular/core/testing';
import { MsalService } from '@azure/msal-angular';
import { App } from './app';
import { appConfig } from './app.config';
import { provideMsalTesting } from 'msal-angular-tester';

describe('example app', () => {
  it('logs in through the real MsalService', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers, provideMsalTesting()],
    });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(TestBed.inject(MsalService).instance.getAllAccounts()).toHaveLength(1);
  });
});
