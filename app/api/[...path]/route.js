import { handleApi } from "@/lib/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function run(request, ctx) {
  const params = await ctx.params;
  const path = "/api/" + (params.path || []).join("/");
  const url = new URL(request.url);
  const qs = Object.fromEntries(url.searchParams.entries());
  let body = {};
  if (request.method === "POST") {
    try {
      body = await request.json();
    } catch {
      body = {};
    }
  }
  const res = await handleApi(request.method, path, qs, body, request.headers.get("cookie") || "");
  const response = Response.json(res.json ?? {}, { status: res.status || 200 });
  if (res.cookie) response.headers.set("set-cookie", res.cookie);
  return response;
}

export { run as GET, run as POST };
