# 1.0.0 acceptance record

| Area                                       | Evidence                                                                                                                                        | Status                                |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Angular Package Format                     | `npm run build`, `npm run check:package`                                                                                                        | Verified locally and in PR CI         |
| Public API and scenarios                   | Client and Angular integration unit tests                                                                                                       | Verified locally and in PR CI         |
| Independent consumer                       | `npm run test:consumer` installs built package into a fresh Angular app                                                                         | Verified locally and in PR CI         |
| Production isolation                       | `npm run build:example`, `npm run check:production`                                                                                             | Verified locally and in PR CI         |
| Browser behavior                           | Sample guard/interceptor and local API exercised by `npm run test:e2e`                                                                          | Verified locally and in PR CI         |
| PR validation                              | [PR #1](https://github.com/ranouf/msal-angular-tester/pull/1) and its CI matrix                                                                 | Three jobs passed on commit `7a28e43` |
| Public npm 1.0.0                           | Maintainer's CLI reported success; `npm view msal-angular-tester version dist-tags --json --prefer-online` returned `1.0.0` and `latest: 1.0.0` | Verified                              |
| GitHub release and future OIDC publication | `release.yml` and npm Trusted Publishing                                                                                                        | Pending first main-branch release     |

The first manual npm publish has no provenance attestation. Later releases are intended to use npm Trusted Publishing and provenance once the connection is configured and a release workflow succeeds. This record does not claim that a command succeeded until its output or public artifact has been checked.
