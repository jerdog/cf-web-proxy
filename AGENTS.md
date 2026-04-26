# AGENTS

This repository contains a Cloudflare Worker proxy project. The following guidance is intended for code agents working on this repository.

## Purpose

`cf-web-proxy` is a Cloudflare Worker that forwards incoming requests to a destination URL specified in the request path, then returns the target response with CORS headers.

## Key files

- `src/index.js` — worker entrypoint and proxy logic
- `wrangler.jsonc` — Cloudflare Worker deployment configuration
- `test/index.spec.js` — test suite using Vitest and Cloudflare Worker helpers
- `package.json` — scripts for development, deployment, and testing
- `vitest.config.js` — worker-specific test configuration

## Recommended Agent Tasks

- Fix or extend proxy behavior in `src/index.js`
- Update or add tests in `test/index.spec.js`
- Improve documentation in `README.md`
- Validate Cloudflare Worker configuration in `wrangler.jsonc`
- Add runtime safety checks or request filtering if needed

## Workflow

1. Review the current proxy implementation and CORS handling.
2. Validate behavior locally using `npm run dev`.
3. Run tests with `npm test` before making changes.
4. Deploy with `npm run deploy` once changes are validated.

## Notes

- The current tests appear to use an outdated "Hello World" expectation; verify and update tests to reflect actual proxy behavior.
- Ensure that any changes preserve method, body, and header handling for proxied requests.
- Document any new configuration requirements or environment variables clearly in `README.md`.
