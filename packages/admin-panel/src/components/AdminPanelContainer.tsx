import React, { useState, useEffect } from "react";
import "../styles.css";
import { WorkspaceProvider } from "../lib/workspace-store";
import { DashboardPage } from "./pages/dashboard-page";
import { OnboardedCompaniesPage } from "./pages/companies-page";
import { InterviewsPage } from "./pages/interviews-page";
import { ApprovalsPage } from "./pages/approvals-page";
import { OffersPage } from "./pages/offers-page";
import { AdminSettingsPage } from "./pages/settings-index-page";
import { AdminLoginPage } from "./admin-login-page";
import { ProtectedRoute } from "./ProtectedRoute";
import SmoothScrollProvider from "./SmoothScrollProvider";

export function AdminPanelContainer() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return window.location.pathname;
    }
    return "/dashboard";
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const cleanPath = window.location.pathname.split("?")[0].replace(/\/+$/, "");
      if (cleanPath.endsWith("/login") || cleanPath === "/login") {
        return false;
      }
      return !!localStorage.getItem("talentflow_admin_auth");
    }
    return false;
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const renderCurrentView = () => {
    const cleanPath = currentPath.split("?")[0].replace(/\/+$/, "");

    // Public login view
    if (cleanPath.endsWith("/login") || cleanPath === "/login") {
      return <AdminLoginPage onSuccess={() => setIsAuthenticated(true)} />;
    }

    // Protected post-login dashboard routes
    return (
      <ProtectedRoute
        isAuthenticated={isAuthenticated}
        redirectTo="/login"
        onAuthSuccess={() => setIsAuthenticated(true)}
      >
        {cleanPath.endsWith("/companies") ? (
          <OnboardedCompaniesPage />
        ) : cleanPath.endsWith("/interviews") ? (
          <InterviewsPage />
        ) : cleanPath.endsWith("/approvals") ? (
          <ApprovalsPage />
        ) : cleanPath.endsWith("/offers") ? (
          <OffersPage />
        ) : cleanPath.includes("/settings") ? (
          <AdminSettingsPage />
        ) : (
          <DashboardPage />
        )}
      </ProtectedRoute>
    );
  };

  return (
    <SmoothScrollProvider>
      <WorkspaceProvider>
        <div className="talentflow-admin-panel-scope min-h-screen bg-background text-foreground font-sans">
          {renderCurrentView()}
        </div>
      </WorkspaceProvider>
    </SmoothScrollProvider>
  );
}

export default AdminPanelContainer;
