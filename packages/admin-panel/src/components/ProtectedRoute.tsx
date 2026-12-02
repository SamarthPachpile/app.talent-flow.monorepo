import React, { useEffect } from "react";
import { AdminLoginPage } from "./admin-login-page";

export interface ProtectedRouteProps {
  isAuthenticated: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
  onAuthSuccess?: () => void;
  onUnauthorized?: () => void;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  isAuthenticated,
  children,
  fallback,
  redirectTo = "/login",
  onAuthSuccess,
  onUnauthorized,
}) => {
  useEffect(() => {
    if (!isAuthenticated) {
      onUnauthorized?.();
      if (redirectTo && typeof window !== "undefined") {
        const cleanPath = window.location.pathname.split("?")[0].replace(/\/+$/, "");
        if (!cleanPath.endsWith("/login") && cleanPath !== "/login") {
          window.history.replaceState({}, "", redirectTo);
        }
      }
    }
  }, [isAuthenticated, redirectTo, onUnauthorized]);

  if (!isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <AdminLoginPage onSuccess={onAuthSuccess || (() => {})} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
