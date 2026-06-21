export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
] as const;

export const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

export const PUBLIC_ROUTES = ["/", "/login", "/register"] as const;

export const PROTECTED_APP_ROUTES = [
  "/dashboard",
  "/properties",
  "/settings",
  "/admin"
] as const;

export const ROLE_LABELS = {
  homeowner: "Homeowner",
  consultant: "Consultant",
  admin: "Admin",
  super_admin: "Super Admin"
} as const;
