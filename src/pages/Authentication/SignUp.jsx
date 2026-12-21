import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useDispatch } from "react-redux";
import { setRole } from "../../store/RoleStore/roleSlice";
import { parseEmailToNameAndInitials } from "../../components/Header/DropdownUser";
import { USER_URL } from "../../utility/constants";
import { parseJsonSafely } from "../../utility/errorHandler";
import { clearSubscriptionLocalStorage } from "../../utility/subscriptionStorage";

// Custom components from your assets
import ModernImage from "../../assets/images/tailwickComp/ModernImage";
import Modern from "../../assets/images/tailwickComp/Modern";

const Signup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [franchiseContext, setFranchiseContext] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '', hasAccount: false });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (location.state?.franchiseContext) {
      setFranchiseContext({
        createdBy: location.state.createdBy,
        franchiseName: location.state.franchiseName,
      });
    }

    const bodyElement = document.body;
    bodyElement.classList.add('font-public');
    document.title = "Sign Up | Digi_card";

    return () => {
      bodyElement.classList.remove('font-public');
    }
  }, [location.state]);

  // Formik for signup
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email('Invalid email address')
        .required('Email is required'),
      password: Yup.string()
        .min(8, 'Password must be at least 8 characters')
        .matches(/[a-z]/, 'Password must include at least one lowercase letter')
        .matches(/[A-Z]/, 'Password must include at least one uppercase letter')
        .matches(/\d/, 'Password must include at least one number')
        .matches(/[!@#$%^&*(),.?":{}|<>]/, 'Password must include at least one special character')
        .required('Password is required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Confirm Password is required'),
    }),
    onSubmit: async (values) => {
      await handleSignup(values);
    },
  });

  const handleSignup = async (values) => {
    setIsLoading(true);
    setMessage({ text: '', type: '', hasAccount: false });
    const planToUse = location.state?.selectedPlan || null;
    let storedAddons = [];
    try {
      const parsedAddons = JSON.parse(localStorage.getItem('selected_addons') || '[]');
      if (Array.isArray(parsedAddons)) storedAddons = parsedAddons;
    } catch (error) {
      console.warn('Could not restore selected plan add-ons for signup:', error);
    }
    const selectedAddons = planToUse
      ? Array.isArray(location.state?.selectedAddons)
        ? location.state.selectedAddons
        : storedAddons
      : [];

    try {
      const res = await fetch(`${USER_URL}/sign-up`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
          createdBy: franchiseContext?.createdBy || location.state?.createdBy,
          selectedPlan: planToUse,
          selectedAddons,
          billingCycle: location.state?.billingCycle || 'monthly',
        }),
      });

      const data = await parseJsonSafely(res);

      if (res.ok) {
        // Derive names & initials identically to signin and DropdownUser
        const parsed = parseEmailToNameAndInitials(values.email);
        const resolvedRole = data.role || data.data?.role || 'customer';
        const resolvedUserId = data.user_id || data.data?._id || data.user?._id || '';
        const resolvedToken = data.token || '';
        const resolvedFirstName = data.firstName || parsed.firstName || '';
        const resolvedLastName = data.lastName || parsed.lastName || '';
        const resolvedName = data.name || parsed.name || (resolvedFirstName ? `${resolvedFirstName} ${resolvedLastName}`.trim() : 'User');

        const pendingInvoice = planToUse && location.state?.invoice
          ? { ...location.state.invoice, userEmail: values.email }
          : null;
        let invoiceSaved = false;
        let invoiceWarning = '';

        if (pendingInvoice) {
          try {
            const invoiceResponse = await fetch(`${USER_URL}/onboarding/invoice`, {
              method: 'PATCH',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
                ...(resolvedToken ? { Authorization: `Bearer ${resolvedToken}` } : {})
              },
              body: JSON.stringify({ invoice: pendingInvoice })
            });
            const invoiceResult = await parseJsonSafely(invoiceResponse);
            if (!invoiceResponse.ok || !invoiceResult.success) {
              throw new Error(invoiceResult.error || invoiceResult.message || 'Could not save your plan invoice.');
            }
            invoiceSaved = true;
          } catch (invoiceError) {
            console.warn('Could not save pending invoice during signup:', invoiceError);
            invoiceWarning = 'Account created! We could not save your invoice automatically — please review your plan to continue.';
          }
        }

        dispatch(setRole(resolvedRole));

        // Store user & onboarding state in localStorage after invoice attempt completes
        if (resolvedUserId) localStorage.setItem('user_id', resolvedUserId);
        localStorage.setItem('user_email', values.email);
        localStorage.setItem('user_role', resolvedRole);
        if (resolvedFirstName) localStorage.setItem('user_first_name', resolvedFirstName);
        if (resolvedLastName) localStorage.setItem('user_last_name', resolvedLastName);
        if (resolvedName) localStorage.setItem('user_name', resolvedName);
        if (resolvedToken) localStorage.setItem('token', resolvedToken);

        if (planToUse) {
          localStorage.setItem('selected_plan', planToUse);
          localStorage.setItem('selected_addons', JSON.stringify(selectedAddons));
          const totalPrice = location.state?.totalPrice ?? localStorage.getItem('selected_plan_price');
          if (totalPrice !== null && totalPrice !== undefined) {
            localStorage.setItem('selected_plan_price', String(totalPrice));
          }
          localStorage.setItem('signup_onboarding_email', values.email.trim().toLowerCase());
          if (invoiceSaved && pendingInvoice) {
            localStorage.setItem('pending_plan_invoice', JSON.stringify(pendingInvoice));
            localStorage.setItem('signup_onboarding_step', 'invoice');
          } else {
            localStorage.removeItem('pending_plan_invoice');
            localStorage.setItem('signup_onboarding_step', 'plan');
          }
        } else if (!franchiseContext) {
          clearSubscriptionLocalStorage();
          localStorage.removeItem('pending_plan_invoice');
          localStorage.removeItem('selected_identity');
          localStorage.setItem('signup_onboarding_step', 'identity');
          localStorage.setItem('signup_onboarding_email', values.email.trim().toLowerCase());
        }

        // Trigger profile sync across Header and DropdownUser
        window.dispatchEvent(new Event('user-profile-updated'));

        setMessage({
          text: invoiceWarning
            ? invoiceWarning
            : invoiceSaved && pendingInvoice
              ? 'Account created successfully! Review your invoice to continue.'
              : planToUse
                ? 'Account created successfully! Continue to plan selection.'
                : 'Account created successfully! Choose your identity to continue.',
          type: 'success',
          hasAccount: false
        });
        formik.resetForm();

        // Keep plan and invoice selection ahead of card creation.
        setTimeout(() => {
          if (franchiseContext) {
            navigate("/signin/partner");
          } else if (!planToUse) {
            navigate("/choose-identity");
          } else if (invoiceSaved && pendingInvoice) {
            navigate('/subscription-invoice', { state: { invoice: pendingInvoice } });
          } else {
            navigate('/choose-plan', {
              state: {
                selectedPlan: planToUse,
                selectedAddons,
                ...(invoiceWarning ? { invoiceWarning } : {})
              }
            });
          }
        }, 800);
      } else {
        const errorMessage = data.error || data.message || '';
        const isEmailExists = res.status === 409 ||
          (errorMessage && /already exists|email_exists|already registered/i.test(errorMessage));

        if (isEmailExists) {
          setMessage({
            text: 'An account with this email already exists.',
            type: 'error',
            hasAccount: true
          });
        } else {
          setMessage({
            text: errorMessage || 'Signup failed. Please try again.',
            type: 'error',
            hasAccount: false
          });
        }
      }
    } catch (error) {
      console.error('Signup error:', error);
      setMessage({
        text: 'Something went wrong. Please try again later.',
        type: 'error',
        hasAccount: false
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <React.Fragment>
      {/* Blue overlay background */}
      <div className="absolute inset-0 bg-blue-900 z-0"></div>

      <div className="relative flex flex-col w-full overflow-hidden xl:flex-row to-custom-800 bg-gradient-to-r from-custom-900 dark:to-custom-900 dark:from-custom-950">
        <ModernImage />
        <div className="min-h-[calc(100vh_-_theme('spacing.4')_*_2)] mx-3 lg:w-[40rem] shrink-0 px-6 py-6 flex items-center justify-center m-4 bg-white dark:bg-zink-800 rounded-lg z-10 relative dark:text-zink-100 md:mx-auto xl:mx-4 dark:border-zink-700 shadow-lg">
          <div className="flex flex-col w-full h-full justify-center">
            <div className="w-full max-w-xs mx-auto">
              {/* Header */}
              <div className="text-center mb-10">
                <h1 className="text-2xl font-bold text-black dark:text-white">
                  {franchiseContext ? "Create Partner Account" :
                    location.state?.selectedPlan ? "Create Your Account" : "Sign Up"}
                </h1>
              </div>

              <form onSubmit={formik.handleSubmit} className="space-y-6">

                {/* Email field */}
                <div className="space-y-3">
                  <label htmlFor="email" className="block text-sm font-semibold text-black dark:text-white">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className={`w-full px-4 py-3 text-sm bg-gray-50 dark:bg-zink-700 border border-gray-300 dark:border-zink-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:shadow-gray-300 focus:shadow-sm transition-all duration-200 disabled:bg-gray-100 dark:disabled:bg-zink-600 disabled:text-gray-500 dark:disabled:text-zink-300 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-zink-400 ${formik.touched.email && formik.errors.email ? 'border-red-500 focus:ring-red-400 focus:shadow-red-300' : ''}`}
                    placeholder={franchiseContext ? "Enter partner's email" : "Enter your email"}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.email}
                    disabled={isLoading}
                  />
                  {formik.touched.email && formik.errors.email && (
                    <div className="text-xs text-red-600 dark:text-red-400">{formik.errors.email}</div>
                  )}
                </div>

                {/* Password field */}
                <div className="space-y-3">
                  <label htmlFor="password" className="block text-sm font-semibold text-black dark:text-white">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      className={`w-full px-4 py-3 text-sm bg-gray-50 dark:bg-zink-700 border border-gray-300 dark:border-zink-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:shadow-gray-300 focus:shadow-sm transition-all duration-200 disabled:bg-gray-100 dark:disabled:bg-zink-600 disabled:text-gray-500 dark:disabled:text-zink-300 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-zink-400 pr-10 ${formik.touched.password && formik.errors.password ? 'border-red-500 focus:ring-red-400 focus:shadow-red-300' : ''}`}
                      placeholder="Create password"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.password}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-zink-400 dark:hover:text-zink-200 transition-colors p-1"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {formik.touched.password && formik.errors.password && (
                    <div className="text-xs text-red-600 dark:text-red-400">{formik.errors.password}</div>
                  )}
                </div>

                {/* Confirm Password field */}
                <div className="space-y-3">
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-black dark:text-white">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      name="confirmPassword"
                      className={`w-full px-4 py-3 text-sm bg-gray-50 dark:bg-zink-700 border border-gray-300 dark:border-zink-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:shadow-gray-300 focus:shadow-sm transition-all duration-200 disabled:bg-gray-100 dark:disabled:bg-zink-600 disabled:text-gray-500 dark:disabled:text-zink-300 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-zink-400 pr-10 ${formik.touched.confirmPassword && formik.errors.confirmPassword ? 'border-red-500 focus:ring-red-400 focus:shadow-red-300' : ''}`}
                      placeholder="Re-enter password"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.confirmPassword}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-zink-400 dark:hover:text-zink-200 transition-colors p-1"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                    <div className="text-xs text-red-600 dark:text-red-400">{formik.errors.confirmPassword}</div>
                  )}
                </div>

                {/* Terms & Conditions */}
                <div className="flex items-center gap-2">
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    className="size-4 border border-gray-300 rounded focus:ring-1 focus:ring-gray-400 checked:bg-blue-600 checked:border-blue-600 dark:checked:bg-blue-500 dark:checked:border-blue-500 dark:border-zink-500"
                    required
                    disabled={isLoading}
                  />
                  <label htmlFor="terms" className="text-sm font-semibold text-black dark:text-white">
                    I agree to the{" "}
                    <Link to="/terms" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                      Terms & Conditions
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                      Privacy Policy
                    </Link>
                  </label>
                </div>

                {/* Status / Error Message */}
                {message.text && (
                  <p className={`text-xs ${message.type === 'error' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                    }`}>
                    <span>{message.text} </span>
                    {message.hasAccount && (
                      <span className="text-slate-700 dark:text-zinc-300">
                        Already have an account?{" "}
                        <Link
                          to={franchiseContext ? "/signin/partner" : "/signin"}
                          className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline transition-colors"
                        >
                          Sign In
                        </Link>
                      </span>
                    )}
                  </p>
                )}

                {/* Create Account button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 active:bg-blue-800 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                      Creating Account...
                    </div>
                  ) : "Create Account"}
                </button>
              </form>

              {/* Already have an account / Sign In link */}
              <div className="text-center pt-8 mt-2">
                <p className="text-gray-700 dark:text-zink-300 text-sm">
                  Already have an account?{" "}
                  <Link to={franchiseContext ? "/signin/partner" : "/signin"} className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors">
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
        <Modern />
      </div>
    </React.Fragment>
  );
};

export default Signup;