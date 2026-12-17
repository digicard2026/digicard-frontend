import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  UserRound,
} from "lucide-react";
import { USER_URL } from "../../utility/constants";
import { proIdentityOptions } from "./proIdentityConfig";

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
  const location = useLocation();
  const [isSaving, setIsSaving] = useState(false);
  const [savingOption, setSavingOption] = useState("");
  const [selectionError, setSelectionError] = useState("");
  const [showProTable, setShowProTable] = useState(
    Boolean(location.state?.showProTable)
  );
  const [isProfessionalRolesOpen, setIsProfessionalRolesOpen] = useState(false);
  const professionalMenuRef = useRef(null);

  useEffect(() => {
    if (!isProfessionalRolesOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        professionalMenuRef.current &&
        !professionalMenuRef.current.contains(event.target)
      ) {
        setIsProfessionalRolesOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsProfessionalRolesOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfessionalRolesOpen]);

  useEffect(() => {
    if (location.state?.showProTable) {
      setShowProTable(true);
    }
  }, [location.state?.showProTable]);

  useEffect(() => {
    document.title = showProTable
      ? "Pro Identity | REVA-YAH ONE"
      : "Choose Your Identity | REVA-YAH ONE";
  }, [showProTable]);

  const handleSelect = async (identity) => {
    setIsSaving(true);
    setSavingOption(identity.value);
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
      localStorage.removeItem("selected_pro_identity");
      localStorage.removeItem("selected_pro_identity_label");
      localStorage.removeItem("selected_pro_role");
      localStorage.removeItem("selected_pro_role_label");
      localStorage.removeItem("selected_pro_features");
      localStorage.setItem("selected_identity", identity.value);
      localStorage.setItem("signup_onboarding_step", "plan");
      navigate("/choose-plan", {
        state: {
          selectedIdentity: identity.value,
        },
      });
    } catch (error) {
      console.error("Could not save identity selection:", error);
      setSelectionError(error.message || "Could not save your identity selection. Please try again.");
    } finally {
      setIsSaving(false);
      setSavingOption("");
    }
  };

  const handleProSubIdentityClick = (proOption, roleOption = null) => {
    setSelectionError("");
    localStorage.setItem("selected_identity", "professional");
    localStorage.setItem("selected_pro_identity", proOption.value);
    localStorage.setItem("selected_pro_identity_label", proOption.title);
    if (roleOption) {
      localStorage.setItem("selected_pro_role", roleOption.value);
      localStorage.setItem("selected_pro_role_label", roleOption.title);
    } else {
      localStorage.removeItem("selected_pro_role");
      localStorage.removeItem("selected_pro_role_label");
    }
    localStorage.removeItem("selected_pro_feature");
    localStorage.removeItem("selected_pro_features");

    const query = new URLSearchParams({ identity: proOption.value });
    if (roleOption) {
      query.set("role", roleOption.value);
    }

    navigate(`/pro-identity-features?${query.toString()}`, {
      state: {
        selectedIdentity: "professional",
        selectedProIdentity: proOption.value,
        selectedProIdentityLabel: proOption.title,
        ...(roleOption
          ? {
              selectedProRole: roleOption.value,
              selectedProRoleLabel: roleOption.title,
            }
          : {}),
      },
    });
  };

  const handleCardClick = (identity) => {
    if (identity.value === "professional") {
      setSelectionError("");
      setShowProTable(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    handleSelect(identity);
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

        {!showProTable ? (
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
                    onClick={() => handleCardClick(identity)}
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
        ) : (
          <section
            aria-label="Pro Identity categories"
            className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center py-8 sm:py-12"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowProTable(false);
                  setSelectionError("");
                }}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to identity types</span>
              </button>

              <span className="inline-flex items-center rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
                STEP 1 <span className="mx-2 text-blue-300">/</span> 2
                <span className="mx-2 text-blue-200">•</span>
                PRO IDENTITY
              </span>
            </div>

            <div className="mb-7 text-center">
              <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                <BriefcaseBusiness className="h-6 w-6" strokeWidth={1.8} />
              </div>
              <h1 className="text-2xl font-extrabold uppercase tracking-tight text-slate-950 sm:text-4xl">
                Pro Identity
              </h1>
              <p className="mt-2 text-sm font-semibold text-blue-700 sm:text-base">
                Individual Professionals.
              </p>
              <p className="mx-auto mt-2 max-w-xl text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                Choose the description on the right that best matches your role to continue to plan selection.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white/95 shadow-xl shadow-blue-900/5">
              <div>
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/90">
                      <th
                        scope="col"
                        className="w-[38%] rounded-tl-2xl border-r border-slate-200/80 px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:w-[36%] sm:px-7 sm:text-xs"
                      >
                        Pro Identity
                      </th>
                      <th
                        scope="col"
                        className="rounded-tr-2xl px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:px-7 sm:text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>Individual Professionals</span>
                          <span className="hidden text-[11px] font-semibold normal-case tracking-normal text-blue-600 sm:inline">
                            Click a description to continue
                          </span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {proIdentityOptions.map((item) => {
                      const ItemIcon = item.icon;
                      const isCurrentSaving = isSaving && savingOption === item.value;

                      return (
                        <tr
                          key={item.value}
                          className="transition-colors hover:bg-blue-50/35"
                        >
                          <td className="border-r border-slate-100 px-4 py-3.5 align-middle sm:px-7 sm:py-4">
                            <div className="flex items-center gap-3">
                              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 sm:flex">
                                <ItemIcon className="h-4 w-4" strokeWidth={2} />
                              </span>
                              <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-[15px]">
                                {item.title}
                              </span>
                            </div>
                          </td>
                          <td className="px-2.5 py-2 align-middle sm:px-4 sm:py-2.5">
                            {item.roles?.length ? (
                              <div ref={professionalMenuRef} className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setIsProfessionalRolesOpen((prev) => !prev)
                                  }
                                  aria-expanded={isProfessionalRolesOpen}
                                  disabled={isSaving}
                                  className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-[15px] ${
                                    isProfessionalRolesOpen
                                      ? "border-blue-200 bg-blue-50/90 text-blue-700 shadow-sm"
                                      : "border-transparent text-slate-700 hover:border-blue-200 hover:bg-blue-50/90 hover:text-blue-700 hover:shadow-sm"
                                  }`}
                                >
                                  <span className="leading-snug underline-offset-4 group-hover:underline">
                                    {item.description}
                                  </span>
                                  <span
                                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                                      isProfessionalRolesOpen
                                        ? "bg-blue-600 text-white"
                                        : "bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white"
                                    }`}
                                  >
                                    <span className="hidden sm:inline">Explore</span>
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                  </span>
                                </button>

                                {isProfessionalRolesOpen && (
                                  <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/15">
                                    <table className="w-full border-collapse text-left">
                                      <tbody className="divide-y divide-slate-100">
                                        {item.roles.map((role) => {
                                          const RoleIcon =
                                            role.icon || BriefcaseBusiness;
                                          return (
                                            <tr
                                              key={role.value}
                                              className="transition-colors hover:bg-blue-50/60"
                                            >
                                              <td className="p-0">
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    handleProSubIdentityClick(
                                                      item,
                                                      role
                                                    )
                                                  }
                                                  className="group/role flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-xs font-semibold text-slate-800 transition-colors hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 sm:text-sm"
                                                >
                                                  <span className="flex items-center gap-2.5">
                                                    <RoleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                                                    <span>{role.title}</span>
                                                  </span>
                                                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600">
                                                    <span className="hidden sm:inline">
                                                      Explore
                                                    </span>
                                                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/role:translate-x-0.5" />
                                                  </span>
                                                </button>
                                              </td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleProSubIdentityClick(item)}
                                disabled={isSaving}
                                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-all duration-150 hover:border-blue-200 hover:bg-blue-50/90 hover:text-blue-700 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-[15px]"
                              >
                                <span className="leading-snug underline-offset-4 group-hover:underline">
                                  {item.description}
                                </span>
                                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                                  <span className="hidden sm:inline">Explore</span>
                                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                </span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {selectionError && (
              <p role="alert" className="mt-5 text-center text-sm font-medium text-red-600">
                {selectionError}
              </p>
            )}
            <p className="mt-6 text-center text-xs text-slate-500 sm:text-sm">
              You can personalize your identity and choose a plan in the next step.
            </p>
          </section>
        )}
      </div>
    </main>
  );
};

export default IdentitySelection;
