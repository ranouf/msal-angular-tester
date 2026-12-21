import { PublicClientApplication } from '@azure/msal-browser';
import { MSAL_INSTANCE } from '@azure/msal-angular';

export const authProviders = [
  {
    provide: MSAL_INSTANCE,
    useFactory: () =>
      new PublicClientApplication({ auth: { clientId: 'replace-in-your-own-application' } }),
  },
];
