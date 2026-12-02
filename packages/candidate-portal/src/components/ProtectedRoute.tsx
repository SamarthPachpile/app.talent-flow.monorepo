import React, { useEffect } from "react";
import { toast } from "../lib/sweetalert";

export interface ProtectedRouteProps {
  isAuthenticated: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
  onUnauthorized?: () => void;
  showToast?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  isAuthenticated,
  children,
  fallback,
  redirectTo,
  onUnauthorized,
  showToast = true,
}) => {
  useEffect(() => {
    if (!isAuthenticated) {
      if (showToast) {
        toast.error("Authentication required. Please sign in to access your candidate dashboard.");
      }
      onUnauthorized?.();
      if (redirectTo && typeof window !== "undefined") {
        window.history.pushState({}, "", redirectTo);
      }
    }
  }, [isAuthenticated, redirectTo, onUnauthorized, showToast]);

  if (!isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
