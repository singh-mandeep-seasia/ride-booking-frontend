import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ROLE_HOME_ROUTES } from "@/constants";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/authStore";
import { toast } from "@/store/toastStore";
import type { LoginPayload, RegisterPayload, UserRole } from "@/types";
import { getDemoUser } from "@/utils/demoAdapter";
import { handleAppError } from "@/utils/errorHandler";

export function useAuth() {
  const navigate = useNavigate();
  const {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    isLoading,
    setAuth,
    setUser,
    setLoading,
    logout: clearAuth,
  } = useAuthStore();

  const login = useCallback(
    async (payload: LoginPayload, expectedRole?: UserRole) => {
      setLoading(true);
      try {
        const res = await authService.login(payload);
        const access = res.data.access || res.data.access_token || res.data.token;
        const refresh = res.data.refresh || res.data.refresh_token || null;

        if (!access) {
          throw new Error("Authentication token missing in server response.");
        }

        let authedUser = res.data.user;
        if (!authedUser) {
          useAuthStore.getState().setTokens(access, refresh);
          const meRes = await authService.me();
          authedUser = meRes.data;
        }

        if (expectedRole && authedUser.role !== expectedRole) {
          const isDriverAlias =
            (expectedRole === "rider" && authedUser.role === "driver") ||
            (expectedRole === "manager" && authedUser.role === "admin");
          if (!isDriverAlias) {
            clearAuth();
            toast.error("Access denied", `Please use the ${authedUser.role} portal to sign in.`);
            return false;
          }
        }

        setAuth({ user: authedUser, accessToken: access, refreshToken: refresh });
        toast.success("Signed in successfully");
        const target = ROLE_HOME_ROUTES[authedUser.role] || "/customer/dashboard";
        navigate(target, { replace: true });
        return true;
      } catch (err) {
        const normalized = handleAppError(err, "auth.login");
        toast.error("Sign in failed", normalized.message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [clearAuth, navigate, setAuth, setLoading]
  );

  const register = useCallback(
    async (payload: RegisterPayload, redirectPath = "/customer/login") => {
      setLoading(true);
      try {
        await authService.register(payload);
        toast.success("Account created", "Please verify your email or sign in.");
        navigate(redirectPath);
        return true;
      } catch (err) {
        const normalized = handleAppError(err, "auth.register");
        toast.error("Registration failed", normalized.message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [navigate, setLoading]
  );

  const logout = useCallback(
    async (redirectTo = "/") => {
      try {
        await authService.logout(refreshToken);
      } catch {
        // Proceed with local logout even if token already expired
      } finally {
        clearAuth();
        toast.info("Signed out");
        navigate(redirectTo, { replace: true });
      }
    },
    [clearAuth, navigate, refreshToken]
  );

  const refreshCurrentUser = useCallback(async () => {
    if (!accessToken) return null;
    try {
      const res = await authService.me();
      setUser(res.data);
      return res.data;
    } catch (err) {
      handleAppError(err, "auth.me");
      return null;
    }
  }, [accessToken, setUser]);

  const loginDemo = useCallback(
    (role: UserRole) => {
      const demoUser = getDemoUser(role);
      setAuth({
        user: demoUser,
        accessToken: `demo-access-${role}-${Date.now()}`,
        refreshToken: null,
      });
      toast.success("Demo Mode active", `Signed in as ${demoUser.full_name} (${role}).`);
      const target = ROLE_HOME_ROUTES[demoUser.role] || "/customer/dashboard";
      navigate(target, { replace: true });
    },
    [navigate, setAuth]
  );

  return {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    login,
    loginDemo,
    register,
    logout,
    refreshCurrentUser,
  };
}
