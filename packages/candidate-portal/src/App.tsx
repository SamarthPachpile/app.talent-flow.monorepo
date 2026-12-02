import React, { useState, useEffect, useCallback } from "react";
import "./index.css";
import {
  emptyCandidatePortalState,
  createCandidatePortalStateFromDoc,
} from "./data/mockCandidateData";
import { CandidatePortalState, StageId, HardwareSelection } from "./types/candidate";
import { CandidateAuthScreen, CandidateAuthSuccessData } from "./components/CandidateAuthScreen";
import { CandidateOnboardingWizard } from "./components/CandidateOnboardingWizard";
import { CandidateCompanySelector } from "./components/CandidateCompanySelector";
import { CandidateDashboardLayout } from "./components/CandidateDashboardLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { toast } from "./lib/sweetalert";
import { Building2, ArrowLeft, Plus } from "lucide-react";
import SmoothScrollProvider from "./components/SmoothScrollProvider";
import {
  CandidateApiService,
  CandidateDocument,
  CandidateAuthService,
  CompanyApiService,
  CompanyDocument,
  getStorageItem,
  setStorageItem,
  removeStorageItem,
} from "@talent-flow/api";

type CandidatePortalView = "companies_list" | "auth" | "wizard" | "dashboard" | "company_root";

const getCandidateBasePath = () => {
  if (typeof window === "undefined") return "";
  const p = window.location.pathname;
  if (p.startsWith("/candidates-portal")) return "/candidates-portal";
  if (p.startsWith("/candidate-portal")) return "/candidate-portal";
  if (p.startsWith("/candidates")) return "/candidates";
  return "";
};

const buildCandidateUrl = (subpath: string) => {
  const base = getCandidateBasePath();
  const cleanSub = subpath.startsWith("/") ? subpath : `/${subpath}`;
  if (!base) return cleanSub;
  if (cleanSub === "/" || cleanSub === "") return base;
  return `${base}${cleanSub}`;
};

const getRouteInfo = (pathname: string) => {
  const clean = pathname.split("?")[0].replace(/\/+$/, "");
  let segments = clean.split("/").filter(Boolean);

  if (
    segments.length > 0 &&
    (segments[0] === "candidates-portal" ||
      segments[0] === "candidate-portal" ||
      segments[0] === "candidates")
  ) {
    segments = segments.slice(1);
  }

  if (segments.length === 0) {
    return {
      targetView: "companies_list" as CandidatePortalView,
      companySlug: null,
      authMode: "login" as "login" | "signup",
    };
  }

  if (segments[0] === "login" || segments[0] === "auth") {
    return {
      targetView: "auth" as CandidatePortalView,
      companySlug: null,
      authMode: "login" as "login" | "signup",
    };
  }
  if (segments[0] === "signup" || segments[0] === "register") {
    return {
      targetView: "auth" as CandidatePortalView,
      companySlug: null,
      authMode: "signup" as "login" | "signup",
    };
  }
  if (segments[0] === "dashboard") {
    return {
      targetView: "dashboard" as CandidatePortalView,
      companySlug: null,
      authMode: "login" as "login" | "signup",
    };
  }
  if (segments[0] === "wizard") {
    return {
      targetView: "wizard" as CandidatePortalView,
      companySlug: null,
      authMode: "login" as "login" | "signup",
    };
  }

  const companySlug = segments[0];
  const action = segments[1];

  if (action === "login" || action === "auth") {
    return {
      targetView: "auth" as CandidatePortalView,
      companySlug,
      authMode: "login" as "login" | "signup",
    };
  }
  if (action === "signup" || action === "register") {
    return {
      targetView: "auth" as CandidatePortalView,
      companySlug,
      authMode: "signup" as "login" | "signup",
    };
  }
  if (action === "wizard") {
    return {
      targetView: "wizard" as CandidatePortalView,
      companySlug,
      authMode: "login" as "login" | "signup",
    };
  }
  if (action === "dashboard") {
    return {
      targetView: "dashboard" as CandidatePortalView,
      companySlug,
      authMode: "login" as "login" | "signup",
    };
  }

  // Default root route for company portal: /:companySlug
  return {
    targetView: "company_root" as CandidatePortalView,
    companySlug,
    authMode: "login" as "login" | "signup",
  };
};

export function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/",
  );

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(getStorageItem<{ authenticated?: boolean } | null>("talentflow_candidate_auth", null)),
  );

  const [activeCompany, setActiveCompany] = useState<CompanyDocument | null>(null);
  const [portalState, setPortalState] = useState<CandidatePortalState>(emptyCandidatePortalState);

  const [candidateProfile, setCandidateProfile] = useState<Partial<CandidateDocument>>(() =>
    getStorageItem<Partial<CandidateDocument>>("talentflow_candidate_profile", {
      fullName: "Candidate User",
      email: "candidate@example.com",
      isCompleted: true,
    }),
  );

  const [activeStageId, setActiveStageId] = useState<StageId>("application");
  const [darkMode, setDarkMode] = useState(false);

  const [isCompanyLoading, setIsCompanyLoading] = useState<boolean>(false);
  const [isCompanyNotFound, setIsCompanyNotFound] = useState<boolean>(false);

  // Load Company document when companySlug changes
  useEffect(() => {
    const route = getRouteInfo(currentPath);
    if (!route.companySlug) {
      setActiveCompany(null);
      setIsCompanyNotFound(false);
      setIsCompanyLoading(false);
      return;
    }

    setIsCompanyLoading(true);
    let isMounted = true;
    CompanyApiService.getCompanyByNameOrDocId(route.companySlug).then((comp) => {
      if (!isMounted) return;
      setIsCompanyLoading(false);
      if (comp) {
        setActiveCompany(comp);
        setIsCompanyNotFound(false);
        setPortalState((prev) => ({
          ...prev,
          candidate: {
            ...prev.candidate,
            companyName: comp.name || prev.candidate.companyName,
          },
        }));
      } else {
        setActiveCompany(null);
        setIsCompanyNotFound(true);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [currentPath]);

  // Helper to load candidate data dynamically from 'candidates' collection
  const loadAuthenticatedCandidateData = useCallback(
    async (emailToUse?: string, uidToUse?: string) => {
      const email =
        emailToUse ||
        getStorageItem<{ email?: string } | null>("talentflow_candidate_auth", null)?.email;

      if (!email) return;

      try {
        const candDoc = await CandidateApiService.getCandidateByEmailOrUid(email, uidToUse);
        if (candDoc) {
          const localSaved = getStorageItem<Partial<CandidateDocument> | null>(
            "talentflow_candidate_profile",
            null,
          );
          const isLocallyCompleted = localSaved?.isCompleted === true;

          const finalCandDoc = {
            ...candDoc,
            isCompleted: isLocallyCompleted || candDoc.isCompleted !== false,
          };
          setCandidateProfile(finalCandDoc);
          setStorageItem("talentflow_candidate_profile", finalCandDoc);
          const dynamicState = createCandidatePortalStateFromDoc(finalCandDoc, activeCompany);
          setPortalState(dynamicState);
          setActiveStageId(dynamicState.candidate.currentStageId || "application");
        }
      } catch (err) {
        console.warn("Error fetching candidate from 'candidates' collection:", err);
      }
    },
    [activeCompany],
  );

  useEffect(() => {
    if (isAuthenticated) {
      loadAuthenticatedCandidateData();
    }
  }, [isAuthenticated, loadAuthenticatedCandidateData]);

  // Listen to Auth state updates with candidate role verification
  useEffect(() => {
    const unsubscribe = CandidateAuthService.onAuthChange(async (user) => {
      if (user && user.email) {
        // Verify this user is an authorized candidate
        const candDoc = await CandidateApiService.getCandidateByEmailOrUid(user.email, user.uid);
        if (candDoc) {
          setIsAuthenticated(true);
          await loadAuthenticatedCandidateData(user.email, user.uid);
        } else {
          // User is not a candidate account (could be a company admin active in auth)
          const storedAuth = localStorage.getItem("talentflow_candidate_auth");
          if (!storedAuth) {
            setIsAuthenticated(false);
          }
        }
      } else {
        const storedAuth = localStorage.getItem("talentflow_candidate_auth");
        if (!storedAuth) {
          setIsAuthenticated(false);
        }
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [loadAuthenticatedCandidateData]);

  // Handle direct visits to company routes when unauthenticated
  useEffect(() => {
    const route = getRouteInfo(currentPath);
    if (
      (route.targetView === "dashboard" ||
        route.targetView === "company_root" ||
        route.targetView === "wizard") &&
      !isAuthenticated
    ) {
      const slug = route.companySlug || "company";
      if (typeof window !== "undefined" && !window.location.pathname.endsWith("/login")) {
        const loginUrl = buildCandidateUrl(`/${slug}/login`);
        window.history.pushState({}, "", loginUrl);
        setCurrentPath(loginUrl);
      }
    }
  }, [currentPath, isAuthenticated]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setCurrentPath(path);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    const targetUrl = buildCandidateUrl(path);
    if (typeof window !== "undefined") {
      window.history.pushState({}, "", targetUrl);
    }
    setCurrentPath(targetUrl);
  };

  const handleSelectCompanyFromList = (company: CompanyDocument) => {
    const slug = (company.subdomain || company.id || company.name)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-");
    setActiveCompany(company);
    setPortalState((prev) => ({
      ...prev,
      candidate: { ...prev.candidate, companyName: company.name },
    }));
    navigateTo(`/${slug}/login`);
  };

  const handleAuthSuccess = async (data: CandidateAuthSuccessData) => {
    setIsAuthenticated(true);
    localStorage.setItem(
      "talentflow_candidate_auth",
      JSON.stringify({ authenticated: true, email: data.email }),
    );

    const initialDoc: Partial<CandidateDocument> = {
      fullName: data.fullName || "Candidate User",
      email: data.email,
      isCompleted: !data.isNewAccount,
    };
    const dynamicState = createCandidatePortalStateFromDoc(initialDoc, activeCompany);
    setPortalState(dynamicState);
    setActiveStageId(dynamicState.candidate.currentStageId || "application");

    const companySlug =
      activeCompany?.subdomain ||
      activeCompany?.id ||
      (activeCompany?.name ? activeCompany.name.toLowerCase().replace(/[^a-z0-9]/g, "-") : null);

    await loadAuthenticatedCandidateData(data.email);
    if (data.isNewAccount) {
      toast.success("Welcome! You are now logged in to the Candidate Dashboard.");
    }
    navigateTo(companySlug ? `/${companySlug}/dashboard` : "/dashboard");
  };

  const handleWizardCompleted = async (completedCandidate: CandidateDocument) => {
    const updatedCandidate = { ...completedCandidate, isCompleted: true };
    setCandidateProfile(updatedCandidate);
    setStorageItem("talentflow_candidate_profile", updatedCandidate);

    await CandidateApiService.saveCandidate(updatedCandidate);

    const companySlug =
      activeCompany?.subdomain ||
      activeCompany?.id ||
      (activeCompany?.name
        ? activeCompany.name.toLowerCase().replace(/[^a-z0-9]/g, "-")
        : "company");

    if (companySlug) {
      await CompanyApiService.registerCandidateToCompany(companySlug, updatedCandidate);
    }

    const dynamicState = createCandidatePortalStateFromDoc(updatedCandidate, activeCompany);
    setPortalState(dynamicState);
    setActiveStageId(dynamicState.candidate.currentStageId || "application");

    toast.success(
      `Candidate profile for ${completedCandidate.fullName} saved to database & registered under company!`,
    );
    navigateTo(companySlug ? `/${companySlug}/dashboard` : "/dashboard");
  };

  const handleUpdateCandidateAvatar = async (newAvatarUrl: string) => {
    setPortalState((prev) => ({
      ...prev,
      candidate: {
        ...prev.candidate,
        avatarUrl: newAvatarUrl,
      },
    }));

    const updatedProfile = {
      ...candidateProfile,
      avatarUrl: newAvatarUrl,
    };
    setCandidateProfile(updatedProfile);
    setStorageItem("talentflow_candidate_profile", updatedProfile);

    if (updatedProfile.email || updatedProfile.id) {
      try {
        await CandidateApiService.saveCandidate(updatedProfile as CandidateDocument);
      } catch (err) {
        console.warn("Failed to persist avatar:", err);
      }
    }
  };

  const handleLogout = async () => {
    await CandidateAuthService.signOut();
    removeStorageItem("talentflow_candidate_auth");
    removeStorageItem("talentflow_candidate_profile");
    setIsAuthenticated(false);
    toast.info("Signed out of candidate portal");

    const companySlug =
      activeCompany?.subdomain ||
      activeCompany?.id ||
      (activeCompany?.name ? activeCompany.name.toLowerCase().replace(/[^a-z0-9]/g, "-") : null);

    if (companySlug) {
      navigateTo(`/${companySlug}/login`);
    } else {
      navigateTo("/");
    }
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const handleAcceptOffer = (signedName: string) => {
    setPortalState((prev) => {
      const updatedOffer = {
        ...prev.offer,
        status: "accepted" as const,
        signedAt: new Date().toISOString(),
        signedName,
      };

      const updatedStages = prev.stages.map((s) =>
        s.id === "offer"
          ? { ...s, status: "completed" as const, badge: "Signed & Accepted" }
          : s.id === "background_check"
            ? { ...s, status: "action_required" as const, badge: "Form Pending" }
            : s,
      );

      return {
        ...prev,
        offer: updatedOffer,
        stages: updatedStages,
        candidate: { ...prev.candidate, currentStageId: "background_check" },
      };
    });

    toast.success("Offer contract e-signed successfully!");
    setActiveStageId("background_check");
  };

  const handleUpdateHardware = (updated: Partial<HardwareSelection>) => {
    setPortalState((prev) => ({
      ...prev,
      hardware: {
        ...prev.hardware,
        ...updated,
        status: "ordered",
        trackingNumber: "FX-9823419082-US",
        carrier: "FedEx Express",
        estimatedDelivery: "Tomorrow by 10:30 AM",
      },
    }));
    toast.success("Hardware choices confirmed & order dispatched to IT!");
  };

  const routeInfo = getRouteInfo(currentPath);

  const renderViewContent = () => {
    // 0. Dedicated 404 - Company Not Found View when an invalid/non-existent company route is accessed
    if (routeInfo.companySlug && !isCompanyLoading && isCompanyNotFound) {
      return (
        <div className="talentflow-candidate-portal-scope min-h-screen bg-background font-sans text-foreground flex flex-col items-center justify-center p-24px text-center animate-fadeIn">
          <div className="max-w-md w-full bg-card border border-border/80 rounded-2xl p-32px shadow-xl space-y-24px">
            <div className="size-64px rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto ring-8 ring-destructive/5">
              <Building2 className="size-32px" />
            </div>

            <div className="space-y-8px">
              <span className="inline-block px-12px py-4px bg-muted text-muted-foreground text-xs font-mono font-semibold rounded-full uppercase tracking-wider">
                404 — Page Not Found
              </span>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Company Portal Not Found
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                No company workspace matching{" "}
                <code className="text-ember font-mono bg-ember/10 px-6px py-2px rounded font-semibold">
                  "{routeInfo.companySlug}"
                </code>{" "}
                was found in the database.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-12px pt-8px">
              <button
                onClick={() => navigateTo("/")}
                className="flex-1 inline-flex items-center justify-center gap-8px px-16px py-10px rounded-xl bg-ember text-ember-foreground hover:bg-ember/90 font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <ArrowLeft className="size-16px" />
                <span>Available Portals</span>
              </button>
              <button
                onClick={() => {
                  const defaultSlug = "acme";
                  navigateTo(`/${defaultSlug}/login`);
                }}
                className="flex-1 inline-flex items-center justify-center gap-8px px-16px py-10px rounded-xl bg-surface border border-border hover:bg-accent text-foreground font-semibold text-xs transition-colors cursor-pointer"
              >
                <Plus className="size-16px text-ember" />
                <span>Register Candidature</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 1. Companies Selection Landing View at /candidates-portal
    if (routeInfo.targetView === "companies_list") {
      return (
        <div className="talentflow-candidate-portal-scope min-h-screen bg-background font-sans text-foreground">
          <CandidateCompanySelector
            onSelectCompany={handleSelectCompanyFromList}
            onRegisterCandidature={() => {
              const defaultSlug = "acme";
              navigateTo(`/${defaultSlug}/signup`);
            }}
            onLogin={() => {
              navigateTo("/login");
            }}
            onSignup={() => {
              navigateTo("/signup");
            }}
          />
        </div>
      );
    }

    // 2. Candidate Auth Screen View (Public Login / Signup)
    if (routeInfo.targetView === "auth") {
      return (
        <div className="talentflow-candidate-portal-scope min-h-screen bg-background font-sans text-foreground">
          <CandidateAuthScreen
            company={activeCompany}
            initialMode={routeInfo.authMode}
            onSuccess={handleAuthSuccess}
            onBackToCompanies={() => navigateTo("/")}
            onBackToHome={() => navigateTo("/")}
          />
        </div>
      );
    }

    // 3. Post-Login Protected Routes (Wizard and Dashboard Views)
    const isCandidateSetupDone = candidateProfile.isCompleted !== false;
    const loginRedirectPath = buildCandidateUrl(
      activeCompany ? `/${activeCompany.subdomain || activeCompany.id}/login` : "/login",
    );

    const loginFallback = (
      <div className="talentflow-candidate-portal-scope min-h-screen bg-background font-sans text-foreground">
        <CandidateAuthScreen
          company={activeCompany}
          initialMode="login"
          onSuccess={handleAuthSuccess}
          onBackToCompanies={() => navigateTo("/")}
          onBackToHome={() => navigateTo("/")}
        />
      </div>
    );

    if (routeInfo.targetView === "wizard") {
      return (
        <ProtectedRoute
          isAuthenticated={isAuthenticated}
          redirectTo={loginRedirectPath}
          fallback={loginFallback}
        >
          <div className="talentflow-candidate-portal-scope min-h-screen bg-background font-sans text-foreground">
            <CandidateOnboardingWizard
              candidateData={candidateProfile}
              onComplete={handleWizardCompleted}
            />
          </div>
        </ProtectedRoute>
      );
    }

    // 4. Candidate Dashboard View (Guarded by ProtectedRoute)
    return (
      <ProtectedRoute
        isAuthenticated={isAuthenticated}
        redirectTo={loginRedirectPath}
        fallback={loginFallback}
      >
        <div className="talentflow-candidate-portal-scope min-h-screen bg-background font-sans text-foreground">
          {!isCandidateSetupDone ? (
            <CandidateOnboardingWizard
              candidateData={candidateProfile}
              onComplete={handleWizardCompleted}
            />
          ) : (
            <CandidateDashboardLayout
              portalState={portalState}
              setPortalState={setPortalState}
              company={activeCompany}
              activeStageId={activeStageId}
              setActiveStageId={setActiveStageId}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              onLogout={handleLogout}
              onAcceptOffer={handleAcceptOffer}
              onUpdateHardware={handleUpdateHardware}
              onUpdateAvatar={handleUpdateCandidateAvatar}
              onSelectCompanyContext={(newComp) => {
                setActiveCompany(newComp);
                if (newComp) {
                  const slug = (newComp.subdomain || newComp.id || newComp.name)
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, "-")
                    .replace(/-+/g, "-");
                  navigateTo(`/${slug}/dashboard`);
                } else {
                  navigateTo("/dashboard");
                }
              }}
            />
          )}
        </div>
      </ProtectedRoute>
    );
  };

  return <SmoothScrollProvider>{renderViewContent()}</SmoothScrollProvider>;
}
