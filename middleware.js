import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { authEnabled } from "@/lib/config";

const isPublicRoute = createRouteMatcher(["/", "/sign-in(.*)", "/sign-up(.*)", "/api/inngest"]);
const protect = clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request) && !request.nextUrl.pathname.startsWith("/api/")) {
    await auth.protect();
  }
});

export default function middleware(request, event) {
  if (authEnabled()) return protect(request, event);
  const path = request.nextUrl.pathname;
  if (path === "/" || path === "/api/inngest") return NextResponse.next();
  if (path.startsWith("/api/")) {
    return NextResponse.json({ error: "Service setup is pending." }, { status: 503 });
  }
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)", "/api/(.*)"],
};
