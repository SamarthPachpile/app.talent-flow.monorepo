import React from "react";
import { Navigate, Outlet } from "react-router-dom";

export interface ProtectedRouteProps {
  isAuthenticated: boolean;
  redirectTo?: string;
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  isAuthenticated,
  redirectTo = "/",
  children,
}) => {
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
