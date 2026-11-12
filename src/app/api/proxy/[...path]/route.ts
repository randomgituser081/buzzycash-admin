import { NextRequest, NextResponse } from "next/server";

// The browser talks to this same-origin route and the server forwards to the API, so the
// admin works from any domain without the backend's CORS list having to know about it.
const BACKEND = (process.env.BACKEND_API_URL || "https://buzzycash.viaspark.site/api/v1").replace(/\/$/, "");

export const dynamic = "force-dynamic";

async function forward(req: NextRequest, path: string[]) {
  // Keep a trailing slash: some routes are registered as e.g. /admin/customers/, and the
  // redirect the API answers otherwise would drop the body of a POST.
  const trailing = req.nextUrl.pathname.endsWith("/") ? "/" : "";
  const target = `${BACKEND}/${path.map(encodeURIComponent).join("/")}${trailing}${req.nextUrl.search}`;
  const headers: Record<string, string> = { Accept: "application/json" };
  const auth = req.headers.get("authorization");
  if (auth) headers.Authorization = auth;
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) headers["X-Forwarded-For"] = forwardedFor;
  const userAgent = req.headers.get("user-agent");
  if (userAgent) headers["User-Agent"] = userAgent;

  const init: RequestInit = { method: req.method, headers, cache: "no-store" };
  if (req.method !== "GET" && req.method !== "HEAD") {
    const body = await req.text();
    if (body) {
      headers["Content-Type"] = req.headers.get("content-type") || "application/json";
      init.body = body;
    }
  }

  try {
    const res = await fetch(target, init);
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "Could not reach the PluserGames API." }, { status: 502 });
  }
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  return forward(req, (await params).path);
}
export async function POST(req: NextRequest, { params }: Ctx) {
  return forward(req, (await params).path);
}
export async function PUT(req: NextRequest, { params }: Ctx) {
  return forward(req, (await params).path);
}
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return forward(req, (await params).path);
}
export async function DELETE(req: NextRequest, { params }: Ctx) {
  return forward(req, (await params).path);
}
