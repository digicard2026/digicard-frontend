import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  UserRound,
} from "lucide-react";
import { USER_URL } from "../../utility/constants";

const identityOptions = [
  {
    value: "personal",
    title: "My Identity",
    description: "For Everyone",
    detail: "Create a digital identity that represents you.",
    icon: UserRound,
  },
  {
    value: "professional",
    title: "Pro Identity",
    description: "For Professionals",
    detail: "Present your expertise and professional profile.",
    icon: BriefcaseBusiness,
  },
  {
    value: "business",
    title: "Business Identity",
    description: "For Organizations",
    detail: "Build a digital presence for your organization.",
    icon: Building2,
  },
];

const IdentitySelection = () => {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [selectionError, setSelectionError] = useState("");

  useEffect(() => {
    document.title = "Choose Your Identity | REVA-YAH ONE";
  }, []);

  const handleSelect = async (identity) => {
    setIsSaving(true);
    setSelectionError("");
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
        throw new Error(result.message || "Could not save your identity selection.");
      }

      localStorage.removeItem("selected_plan");
      localStorage.removeItem("selected_addons");
      localStorage.removeItem("selected_plan_price");
      localStorage.setItem("selected_identity", identity.value);
      localStorage.setItem("signup_onboarding_step", "plan");
      navigate("/choose-plan", {
        state: { selectedIdentity: identity.value },
      });
    } catch (error) {
      console.error("Could not save identity selection:", error);
      setSelectionError(error.message || "Could not save your identity selection. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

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

        <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center py-12 sm:py-16">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
              STEP 1 <span className="mx-2 text-blue-300">/</span> 2
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              Choose your digital identity
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              One platform, made for you. Select the identity that best describes
              what you want to create.
            </p>
          </div>

          <section
            aria-label="Choose your identity"
            className="grid gap-5 md:grid-cols-3"
          >
            {identityOptions.map((identity) => {
              const Icon = identity.icon;

              return (
                <button
                  key={identity.value}
                  type="button"
                  onClick={() => handleSelect(identity)}
                  disabled={isSaving}
                  className="group relative flex min-h-64 flex-col items-start rounded-2xl border border-slate-200 bg-white/90 p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:p-7"
                >
                  <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-6 w-6" strokeWidth={1.8} />
                  </span>
                  <span className="text-xl font-bold tracking-tight text-slate-900">
                    {identity.title}
                  </span>
                  <span className="mt-1 text-sm font-semibold text-blue-700">
                    {identity.description}
                  </span>
                  <span className="mt-3 text-sm leading-6 text-slate-600">
                    {identity.detail}
                  </span>
                  <span className="mt-auto flex w-full items-center justify-between pt-7 text-sm font-semibold text-slate-500 transition-colors group-hover:text-blue-700">
                    <span>Explore this option</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              );
            })}
          </section>

          {selectionError && (
            <p role="alert" className="mt-5 text-center text-sm font-medium text-red-600">
              {selectionError}
            </p>
          )}
          <p className="mt-7 text-center text-xs text-slate-500 sm:text-sm">
            You can personalize your identity and choose a plan in the next step.
          </p>
        </section>
      </div>
    </main>
  );
};

export default IdentitySelection;
