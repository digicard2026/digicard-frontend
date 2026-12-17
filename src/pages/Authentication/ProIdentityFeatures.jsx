import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Sparkles,
} from "lucide-react";
import { USER_URL } from "../../utility/constants";
import {
  featureMeta,
  getProIdentityByValue,
} from "./proIdentityConfig";

const ProIdentityFeatures = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const activeIdentityValue =
    location.state?.selectedProIdentity ||
    searchParams.get("identity") ||
    localStorage.getItem("selected_pro_identity") ||
    "student";

  const requestedRoleValue =
    location.state?.selectedProRole ||
    searchParams.get("role") ||
    localStorage.getItem("selected_pro_role") ||
    "";

  const activeIdentity = useMemo(
    () => getProIdentityByValue(activeIdentityValue),
    [activeIdentityValue]
  );

  const activeRole = useMemo(() => {
    if (!activeIdentity.roles?.length) return null;
    return (
      activeIdentity.roles.find((role) => role.value === requestedRoleValue) ||
      activeIdentity.roles[0]
    );
  }, [activeIdentity, requestedRoleValue]);

  const featuresList = useMemo(() => {
    if (activeRole) return activeRole.features;
    return activeIdentity.features || [];
  }, [activeIdentity, activeRole]);

  const [selectedFeature, setSelectedFeature] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const displayTitle = activeRole ? activeRole.title : activeIdentity.title;
  const displaySubtitle = activeRole
    ? `${activeIdentity.title} — ${activeIdentity.description}`
    : activeIdentity.description;

  useEffect(() => {
    document.title = `${displayTitle} Features | REVA-YAH ONE`;
  }, [displayTitle]);

  useEffect(() => {
    setSelectedFeature("");
    setSaveError("");
  }, [activeIdentity.value, activeRole?.value]);

  const handleSelectSingleFeature = (featureName) => {
    setSaveError("");
    setSelectedFeature((prevFeature) =>
      prevFeature === featureName ? "" : featureName
    );
  };

  const handleContinue = async () => {
    if (!selectedFeature) {
      setSaveError("Please select one feature to continue.");
      return;
    }

    setIsSaving(true);
    setSaveError("");
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${USER_URL}/onboarding/identity-selected`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Could not save your identity selection."
        );
      }

      localStorage.removeItem("selected_plan");
      localStorage.removeItem("selected_addons");
      localStorage.removeItem("selected_plan_price");
      localStorage.setItem("selected_identity", "professional");
      localStorage.setItem("selected_pro_identity", activeIdentity.value);
      localStorage.setItem("selected_pro_identity_label", activeIdentity.title);
      if (activeRole) {
        localStorage.setItem("selected_pro_role", activeRole.value);
        localStorage.setItem("selected_pro_role_label", activeRole.title);
      } else {
        localStorage.removeItem("selected_pro_role");
        localStorage.removeItem("selected_pro_role_label");
      }
      localStorage.setItem("selected_pro_feature", selectedFeature);
      localStorage.setItem(
        "selected_pro_features",
        JSON.stringify([selectedFeature])
      );
      localStorage.setItem("signup_onboarding_step", "plan");

      navigate("/choose-plan", {
        state: {
          selectedIdentity: "professional",
          selectedProIdentity: activeIdentity.value,
          selectedProIdentityLabel: activeIdentity.title,
          ...(activeRole
            ? {
                selectedProRole: activeRole.value,
                selectedProRoleLabel: activeRole.title,
              }
            : {}),
          selectedProFeature: selectedFeature,
          selectedProFeatures: [selectedFeature],
        },
      });
    } catch (error) {
      console.error("Could not continue with feature selection:", error);
      setSaveError(
        error.message ||
          "Could not save your feature selection. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const ActiveIcon =
    (activeRole && activeRole.icon) || activeIdentity.icon || BriefcaseBusiness;
  const selectedFeatureMeta = selectedFeature
    ? featureMeta[selectedFeature]
    : null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f4f9ff] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-blue-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-32 h-[28rem] w-[28rem] rounded-full bg-cyan-100/60 blur-3xl"
      />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1360px] flex-col">
        <header className="flex items-center justify-between border-b border-slate-200/80 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-400 text-white shadow-md shadow-blue-600/20">
              <span className="text-xl font-black tracking-tighter">R</span>
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                REVA-YAH ONE
              </p>
              <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
                One Link. One Identity. Infinite Possibilities.
              </p>
            </div>
          </div>
          <span className="hidden text-xs font-semibold text-slate-500 sm:block">
            A digital identity for every ambition
          </span>
        </header>

        <section
          aria-label="Individual Professionals Features"
          className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center py-8 sm:py-12"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                navigate("/choose-identity", { state: { showProTable: true } })
              }
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Pro Identity</span>
            </button>

            <span className="inline-flex items-center rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
              STEP 1 <span className="mx-2 text-blue-300">/</span> 2
              <span className="mx-2 text-blue-200">•</span>
              FEATURES
            </span>
          </div>

          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
              <ActiveIcon className="h-6 w-6" strokeWidth={1.8} />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Individual Professionals - Features
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {displayTitle}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
              {displaySubtitle}. Select any one feature below to continue.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-xl shadow-blue-900/5 sm:p-8">
            <div className="mb-5 border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Available Features for {displayTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Select any one feature button below to continue.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {featuresList.map((featureName) => {
                const meta = featureMeta[featureName] || {};
                const FeatureIcon = meta.icon || Sparkles;
                const isSelected = selectedFeature === featureName;

                return (
                  <button
                    key={featureName}
                    type="button"
                    onClick={() => handleSelectSingleFeature(featureName)}
                    aria-pressed={isSelected}
                    className={`inline-flex cursor-pointer items-center gap-2.5 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 sm:text-[15px] ${
                      isSelected
                        ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                        : "border-slate-200 bg-white text-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50/80 hover:text-blue-700 hover:shadow-md"
                    }`}
                  >
                    <FeatureIcon
                      className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
                      strokeWidth={1.9}
                    />
                    <span>{featureName}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedFeature && (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 sm:text-sm">
                <Sparkles className="h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <span className="font-bold">
                    {activeRole
                      ? `${activeRole.title} — ${selectedFeature}`
                      : selectedFeature}
                  </span>
                  {selectedFeatureMeta?.caption && (
                    <span className="text-blue-800/80">
                      {" "}
                      — {selectedFeatureMeta.caption}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col items-stretch justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
              <div className="text-xs text-slate-600 sm:text-sm">
                <span className="font-bold text-slate-900">{displayTitle}</span>
                <span className="mx-2 text-slate-300">•</span>
                <span>
                  {selectedFeature
                    ? `Selected: ${selectedFeature}`
                    : "Choose any one feature to continue"}
                </span>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                disabled={isSaving || !selectedFeature}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                <span>
                  {isSaving ? "Saving selection..." : "Continue to Choose Plan"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {saveError && (
            <p
              role="alert"
              className="mt-4 text-center text-sm font-medium text-red-600"
            >
              {saveError}
            </p>
          )}
        </section>
      </div>
    </main>
  );
};

export default ProIdentityFeatures;