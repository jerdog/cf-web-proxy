import {
	env,
	createExecutionContext,
	waitOnExecutionContext,
} from "cloudflare:test";
import { describe, it, expect, vi, afterEach } from "vitest";
import worker from "../src";

describe("Cloudflare proxy worker", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("returns a help message when no target URL is provided", async () => {
		const request = new Request("http://example.com/");
		const ctx = createExecutionContext();

		const response = await worker.fetch(request, env, ctx);
		await waitOnExecutionContext(ctx);

		expect(response.status).toBe(200);
		expect(await response.text()).toContain("Proxy is active");
	});

	it("proxies requests to the target URL and adds CORS headers", async () => {
		const request = new Request(
			"http://example.com/https://api.example.com/test?value=1",
			{
				method: "POST",
				headers: {
					"X-Test-Header": "test-value",
					Origin: "http://example.com",
				},
				body: "request body",
			}
		);
		const ctx = createExecutionContext();

		let proxiedRequest;
		vi.stubGlobal("fetch", async (req) => {
			proxiedRequest = req;
			return new Response("proxied response", {
				status: 201,
				headers: { "X-Source": "proxy" },
			});
		});

		const response = await worker.fetch(request, env, ctx);
		await waitOnExecutionContext(ctx);

		expect(proxiedRequest).toBeDefined();
		expect(proxiedRequest.url).toBe("https://api.example.com/test?value=1");
		expect(proxiedRequest.method).toBe("POST");
		expect(proxiedRequest.headers.get("X-Test-Header")).toBe("test-value");
		expect(proxiedRequest.headers.get("Origin")).toBeNull();
		expect(proxiedRequest.headers.get("Referer")).toBeNull();

		expect(response.status).toBe(201);
		expect(await response.text()).toBe("proxied response");
		expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
		expect(response.headers.get("Access-Control-Allow-Methods")).toContain("GET");
	});

	it("handles CORS preflight OPTIONS requests", async () => {
		const request = new Request(
			"http://example.com/https://api.example.com/test",
			{
				method: "OPTIONS",
				headers: {
					Origin: "http://example.com",
					"Access-Control-Request-Method": "POST",
					"Access-Control-Request-Headers": "X-Test-Header",
				},
			}
		);
		const ctx = createExecutionContext();

		const response = await worker.fetch(request, env, ctx);
		await waitOnExecutionContext(ctx);

		expect(response.status).toBe(200);
		expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
		expect(response.headers.get("Access-Control-Allow-Methods")).toContain("POST");
		expect(response.headers.get("Access-Control-Allow-Headers")).toBe("X-Test-Header");
	});
});
