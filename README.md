# cf-web-proxy

A lightweight Cloudflare Worker that proxies outgoing HTTP requests to an arbitrary target URL and returns the response with permissive CORS headers.

## Overview

This repository contains a Cloudflare Worker implemented in `src/index.js` and configured using `wrangler.jsonc`.
The worker accepts requests whose pathname encodes a destination URL and forwards the request to that target.

## Features

- Proxy requests to external URLs using Cloudflare Worker runtime
- Automatically prepends `https://` when the target URL is missing a scheme
- Supports browser-friendly CORS responses
- Handles preflight `OPTIONS` requests
- Preserves request method, headers, and body for proxy requests

## Getting Started

### Prerequisites

- Node.js
- npm
- Cloudflare Wrangler CLI
- Cloudflare account and API token with permissions to manage Workers

### Install Dependencies

```bash
npm install
```

### Local Development

Run the worker locally:

```bash
npm run dev
```

### Deploying

Set your Cloudflare credentials and deploy:

```bash
export CLOUDFLARE_API_TOKEN=your_token
export CLOUDFLARE_ACCOUNT_ID=your_account_id
npm run deploy
```

### Testing

Run the project tests in watch mode:

```bash
npm test
```

Run tests once in non-watch mode:

```bash
npm test -- --run
```

Or use:

```bash
npx vitest run
```

## Usage

The proxy expects the target URL to be appended to the worker URL path.

Example:

```text
https://<your-worker>.workers.dev/https://api.ipify.org
```

If the path is missing a scheme, the worker auto-prepends `https://`:

```text
https://<your-worker>.workers.dev/api.ipify.org
```

If no target URL is provided, the worker returns a help message.

## Project Structure

- `src/index.js` — Cloudflare Worker fetch handler and proxy logic
- `wrangler.jsonc` — Cloudflare Worker configuration
- `test/index.spec.js` — Vitest test file
- `package.json` — npm scripts and development dependencies
- `vitest.config.mjs` — Worker-specific Vitest configuration

## Notes

- The worker uses a permissive CORS policy (`Access-Control-Allow-Origin: *`). Use caution if exposing this proxy in production.
- No authentication or request filtering is implemented by default.
- The current repository test file contains a placeholder "Hello World" test and may need updated assertions if new proxy behavior is added.
- The Cloudflare Workers test runtime may print a non-fatal internal cleanup message such as `workerd/api/web-socket.c++:821: disconnected: WebSocket peer disconnected` after tests complete. If the suite passes, this is likely a runtime teardown warning from `@cloudflare/vitest-pool-workers`, not a code regression.
