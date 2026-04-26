export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Handle CORS Preflight (OPTIONS) requests
    if (request.method === "OPTIONS") {
      return handleOptions(request);
    }

    // 2. Extract the target URL from the path
    // Example: https://your-worker.workers.dev/https://api.ipify.org
    let targetUrlStr = url.pathname.substring(1) + url.search;

    // If no URL is provided, return a friendly help message
    if (!targetUrlStr || targetUrlStr === "") {
      return new Response(
        "Proxy is active. Append the destination URL to the path.\nExample: /https://example.com",
        { status: 200 }
      );
    }

    // Auto-prepend https:// if the user forgot it
    if (!targetUrlStr.startsWith('http://') && !targetUrlStr.startsWith('https://')) {
      targetUrlStr = 'https://' + targetUrlStr;
    }

    try {
      const targetUrl = new URL(targetUrlStr);

      // 3. Clone and clean the request headers
      const newHeaders = new Headers(request.headers);

      // Remove headers that tie the request to your Worker's domain
      // so the target server doesn't get confused
      newHeaders.delete('Host');
      newHeaders.delete('Referer');
      newHeaders.delete('Origin');

      // 4. Construct the outgoing proxy request
      const proxyRequest = new Request(targetUrl, {
        method: request.method,
        headers: newHeaders,
        // Only attach a body if it's a method that allows one
        body: ['GET', 'HEAD'].includes(request.method) ? null : request.body,
        redirect: 'follow' // Automatically follow redirects
      });

      // 5. Fetch the target destination through Cloudflare's network
      const response = await fetch(proxyRequest);

      // 6. Add permissive CORS headers to the response
      // (Useful if you are calling this proxy from a web browser application)
      const responseHeaders = new Headers(response.headers);
      responseHeaders.set('Access-Control-Allow-Origin', '*');
      responseHeaders.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      responseHeaders.set('Access-Control-Expose-Headers', '*');

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders
      });

    } catch (e) {
      return new Response("Proxy Error: " + e.message, { status: 500 });
    }
  }
};

// Helper function to handle CORS preflight requests
function handleOptions(request) {
  let headers = request.headers;
  if (
    headers.get("Origin") !== null &&
    headers.get("Access-Control-Request-Method") !== null &&
    headers.get("Access-Control-Request-Headers") !== null
  ) {
    let respHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS,PUT,PATCH,DELETE",
      "Access-Control-Max-Age": "86400", // Cache for 24 hours
      "Access-Control-Allow-Headers": request.headers.get("Access-Control-Request-Headers"),
    };
    return new Response(null, { headers: respHeaders });
  } else {
    return new Response(null, {
      headers: { Allow: "GET, HEAD, POST, OPTIONS, PUT, PATCH, DELETE" },
    });
  }
}