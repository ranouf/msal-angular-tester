# Repository automation

The [CI workflow](../.github/workflows/ci.yml) validates every pull request and push to `main`. Its matrix covers MSAL Angular 6.0.0 with MSAL Browser 5.17.0 and 5.31.2, plus MSAL Angular 6.4.0 with MSAL Browser 5.31.2. Each job runs formatting, lint, APF build and package validation, versioning tests, packed external consumer, unit tests, sample build, production isolation, and Playwright Chromium. See [testing](TESTING.md).

[Dependabot](../.github/dependabot.yml) checks npm workspaces and GitHub Actions every Monday at 17:20 America/Toronto and groups version updates in `dependency-batch`. Security updates may arrive separately. The [auto-merge workflow](../.github/workflows/dependabot-auto-merge.yml) accepts only a current, successful CI run for a Dependabot PR targeting `main`; it can request a Dependabot rebase for a branch behind `main`, then squash-merge a clean update and dispatch the release workflow. Other PRs require a normal maintainer merge.

For rebase requests, configure `DEPENDABOT_REBASE_TOKEN` as a repository secret containing a fine-grained token with **Pull requests: Read and write** access, held by an identity with repository write access. The token is used by the default-branch automation, not PR validation. If absent when a rebase is needed, that workflow fails and the failure reporter opens a diagnostic issue. The workflow uses a marker to avoid repeating a request for the same commit.

The [failure reporter](../.github/workflows/failure-alert.yml) creates or updates an issue assigned to `ranouf` when CI or npm release fails, with failed jobs and steps and a workflow link. GitHub email delivery depends on the maintainer's [notification settings](https://github.com/settings/notifications).

Protect `main` with PRs and a current successful `validate` check, including for administrators, if the repository settings allow it. A manually dispatched CI run is useful for diagnosis but does not replace the required PR check. Configure npm Trusted Publishing as described in [releasing](RELEASING.md); no npm token is stored in GitHub.
