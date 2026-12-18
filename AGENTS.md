# msal-angular-tester project instructions

- Keep this an independent public Angular testing package. The consumer API must use Angular's real MSAL service, guard, interceptor, broadcast service, and redirect component; replace only `MSAL_INSTANCE`.
- Keep the normal sample provider real and the test provider behind the dedicated e2e file replacement. Never ship real credentials or test-only providers in production bundles.
- Document public exports, scenarios, limitations, and migration steps alongside code changes. Keep root documentation for contributors and the package README for npm consumers.
- Before claiming compatibility, run relevant unit, sample, package, independent consumer, production isolation, and browser checks. Check public npm artifacts before claiming publication.
- Follow the release version formula in `scripts/release-version.mjs`, with the first version `1.0.0` and subsequent minor increments with commit-count patches.
- Use English for code, comments, commits, and PR descriptions. Preserve unrelated changes. Do not copy private reference source or assets.
