import { PUBLIC_ROUTES } from "@/lib/constants";
import type { UserRole } from "@/lib/types";

export function isPublicRoute(pathname: string) {
  if (pathname.startsWith("/api")) return true;
  return PUBLIC_ROUTES.some((route) => pathname === route);
}

export function isAdminRoute(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function canAccessAdmin(role?: UserRole | null) {
  return role === "admin" || role === "super_admin";
}

export function shouldBypassAuth() {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}
