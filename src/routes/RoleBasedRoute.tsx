import { Navigate, Outlet } from "react-router-dom";
import { ROLE_HOME_ROUTES } from "@/constants";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types";

interface RoleBasedRouteProps {
  allowedRoles: UserRole[];
  fallbackPath?: string;
}

export function RoleBasedRoute({ allowedRoles, fallbackPath }: RoleBasedRouteProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to={fallbackPath || "/customer/login"} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const userHome = ROLE_HOME_ROUTES[user.role] || "/";
    return <Navigate to={userHome} replace />;
  }

  return <Outlet />;
}
