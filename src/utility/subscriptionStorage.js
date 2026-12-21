const SUBSCRIPTION_STORAGE_KEYS = [
  "selected_plan",
  "selected_addons",
  "selected_services",
  "selected_plan_price",
];

const SERVICE_FEATURE_KEYS = [
  "nfcCardService",
  "multiWebsiteSetup",
  "customCardSetup",
  "profileReaction",
];

const normalizeKey = (value) =>
  String(value || "").replace(/[\s\-_]/g, "").toLowerCase();

/**
 * Removes all subscription and add-on selection keys from localStorage.
 */
export const clearSubscriptionLocalStorage = () => {
  SUBSCRIPTION_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
};

/**
 * Reconciles subscription localStorage state against the backend `/check/status` payload.
 */
export const syncSubscriptionLocalStorage = (sub, resolvedPlanOverride = null) => {
  const hasValidSubscription =
    Boolean(sub) && sub.hasSubscription !== false && sub.status !== "expired";

  if (!hasValidSubscription) {
    clearSubscriptionLocalStorage();
    return;
  }

  const resolvedPlan = resolvedPlanOverride || sub.planType || sub.planName;
  if (resolvedPlan && resolvedPlan !== "free") {
    localStorage.setItem("selected_plan", resolvedPlan);
  } else {
    localStorage.removeItem("selected_plan");
  }

  const addons = Array.isArray(sub.purchasedAddons) ? sub.purchasedAddons : [];
  if (addons.length > 0) {
    localStorage.setItem("selected_addons", JSON.stringify(addons));
  } else {
    localStorage.removeItem("selected_addons");
  }

  const matchedServices = SERVICE_FEATURE_KEYS.filter((serviceKey) =>
    addons.some((addon) => normalizeKey(addon) === normalizeKey(serviceKey))
  );
  if (matchedServices.length > 0) {
    localStorage.setItem("selected_services", JSON.stringify(matchedServices));
  } else {
    localStorage.removeItem("selected_services");
  }

  const price = sub.price || sub.amountPaid;
  if (price) {
    localStorage.setItem("selected_plan_price", String(price));
  } else {
    localStorage.removeItem("selected_plan_price");
  }
};
