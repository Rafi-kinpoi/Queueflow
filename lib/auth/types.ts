export const userRoles = [
  "customer",
  "restaurant_owner",
  "restaurant_staff",
  "admin",
] as const;

export type UserRole = (typeof userRoles)[number];

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && userRoles.includes(value as UserRole);
}

export function getRoleLabel(role: UserRole) {
  const labels: Record<UserRole, string> = {
    admin: "Admin",
    customer: "Customer",
    restaurant_owner: "Restaurant Owner",
    restaurant_staff: "Restaurant Staff",
  };

  return labels[role];
}
