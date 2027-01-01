// Java for Android compiler proxy.
// Deploy as a Cloudflare Worker and add ONLINECOMPILER_API_KEY as a secret.
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
    if (!env.ONLINECOMPILER_API_KEY) {
      return new Response(JSON.stringify({ message: "Compiler API key is not configured on the worker." }), {
        status: 500, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    try {
      const body = await request.json();
      if (body.language !== "java" || !Array.isArray(body.files) || !body.files[0]?.content) {
        return new Response(JSON.stringify({ message: "Invalid Java compile request." }), {
          status: 400, headers: { ...cors, "Content-Type": "application/json" }
        });
      }
      const upstream = await fetch("https://api.onlinecompiler.io/api/v2/piston/execute", {
        method: "POST",
        headers: {
          "Authorization": env.ONLINECOMPILER_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      const result = await upstream.text();
      return new Response(result, {
        status: upstream.status,
        headers: { ...cors, "Content-Type": upstream.headers.get("Content-Type") || "application/json" }
      });
    } catch (error) {
      return new Response(JSON.stringify({ message: "Worker error: " + error.message }), {
        status: 500, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};