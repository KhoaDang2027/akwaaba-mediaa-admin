import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose/jwt/verify";
import { canAccessPath, canAccessAdmin, stripBasePath } from "@/lib/rbac";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH?.trim() || "";

function getPublicPaths(): string[] {
  const paths = ["/api", "/unauthorized", "/login"];
  if (BASE) {
    return paths.map(p => `${BASE}${p}`);
  }
  return paths;
}

function redirect(request: NextRequest, path: string) {
  let target = path.startsWith("/") ? path : `/${path}`;
  if (BASE && !target.startsWith(BASE) && target !== "/") {
    target = `${BASE}${target}`;
  } else if (BASE && target === "/") {
    target = BASE;
  }
  return NextResponse.redirect(new URL(target, request.url));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Public paths - cho phép truy cập không cần token
  const publicPaths = getPublicPaths();
  const isPublicPath = publicPaths.some(p => pathname === p || pathname.startsWith(`${p}/`));
  
  if (isPublicPath) {
    return NextResponse.next();
  }
  
  const token = request.cookies.get("admin_jwt")?.value;
  const routePath = stripBasePath(pathname, BASE);
  
  // Nếu đang ở login và có token -> redirect dashboard
  if (routePath === "/login" && token) {
    return redirect(request, "/");
  }
  
  // Nếu không phải login và không có token -> redirect login
  if (routePath !== "/login" && !token) {
    const loginUrl = BASE ? `${BASE}/login` : "/login";
    return NextResponse.redirect(new URL(loginUrl, request.url));
  }
  
  if (!token) {
    return NextResponse.next();
  }
  
  // Verify token
  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return redirect(request, "/login");
    }
    
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);
    const userRole = typeof payload.role === "string" ? payload.role : null;
    
    if (!canAccessAdmin(userRole)) {
      const unauthorizedUrl = BASE ? `${BASE}/unauthorized` : "/unauthorized";
      return NextResponse.redirect(new URL(unauthorizedUrl, request.url));
    }
    
    if (!canAccessPath(routePath, userRole)) {
      const unauthorizedUrl = BASE ? `${BASE}/unauthorized` : "/unauthorized";
      return NextResponse.redirect(new URL(unauthorizedUrl, request.url));
    }
    
    return NextResponse.next();
  } catch {
    const loginUrl = BASE ? `${BASE}/login` : "/login";
    return NextResponse.redirect(new URL(loginUrl, request.url));
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};