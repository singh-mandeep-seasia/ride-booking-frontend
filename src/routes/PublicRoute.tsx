import { Navigate, Outlet } from "react-router-dom";
import { ROLE_HOME_ROUTES } from "@/constants";
import { useAuthStore } from "@/store/authStore";

export function PublicRoute() {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated && user?.role) {
    const redirectPath = ROLE_HOME_ROUTES[user.role] || "/customer/dashboard";
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
}
