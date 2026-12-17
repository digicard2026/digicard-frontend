import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CreditCard,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { CHECK_URL, PAYMENT_URL, USER_URL } from '../../utility/constants';

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

const readStoredInvoice = () => {
  try {
    const storedInvoice = localStorage.getItem('pending_plan_invoice');
    return storedInvoice ? JSON.parse(storedInvoice) : null;
  } catch {
    return null;
  }
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const SubscriptionInvoice = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const invoice = location.state?.invoice || readStoredInvoice();
  const [checkoutReady, setCheckoutReady] = useState(Boolean(window.Razorpay));
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingAction, setProcessingAction] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const addons = useMemo(
    () => (Array.isArray(invoice?.addons) ? invoice.addons : []),
    [invoice]
  );
  const serviceKeys = useMemo(
    () => addons.filter((item) => item.type === 'service').map((item) => item.key),
    [addons]
  );
  const canSkipPayment = invoice?.allowTrialSkip !== false;
  const signedInEmail = (localStorage.getItem('user_email') || '').trim().toLowerCase();
  const invoiceEmail = (invoice?.userEmail || '').trim().toLowerCase();
  const validInvoice = Boolean(
    invoice?.planName &&
    Number.isFinite(Number(invoice?.basePrice)) &&
    Number.isFinite(Number(invoice?.totalPrice)) &&
    (!signedInEmail || !invoiceEmail || signedInEmail === invoiceEmail)
  );

  useEffect(() => {
    if (window.Razorpay) {
      setCheckoutReady(true);
      return undefined;
    }

    let script = document.querySelector('script[data-razorpay-checkout]');
    const isNewScript = !script;
    if (!script) {
      script = document.createElement('script');
      script.dataset.razorpayCheckout = 'true';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
    }

    const handleLoad = () => setCheckoutReady(Boolean(window.Razorpay));
    const handleError = () => setErrorMessage('Secure checkout could not be loaded. Please try again.');
    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);
    if (isNewScript) document.body.appendChild(script);

    return () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    if (!validInvoice) {
      navigate('/choose-plan', { replace: true });
    }
  }, [navigate, validInvoice]);

  const clearOnboarding = async () => {
    const token = localStorage.getItem('token') || '';
    const response = await fetch(`${USER_URL}/onboarding/completed`, {
      method: 'PATCH',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Could not save onboarding completion.');
    }

    localStorage.removeItem('pending_plan_invoice');
    localStorage.removeItem('signup_onboarding_step');
    localStorage.removeItem('signup_onboarding_email');
  };

  const getDashboardState = (totalPrice = invoice.totalPrice) => ({
    selectedPlan: invoice.planName,
    selectedAddons: addons.map((addon) => addon.key),
    selectedServices: serviceKeys,
    addonsObject: addons.reduce((result, addon) => {
      result[addon.key] = true;
      return result;
    }, {}),
    billingCycle: invoice.billingCycle || 'monthly',
    totalPrice,
    userEmail: invoice.userEmail || localStorage.getItem('user_email') || ''
  });

  const handleSkipPayment = async () => {
    const token = localStorage.getItem('token') || '';
    if (!token) {
      navigate('/signin');
      return;
    }

    setIsProcessing(true);
    setProcessingAction('trial');
    setErrorMessage('');
    try {
      const response = await fetch(`${CHECK_URL}/save-trial-plan`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          planName: invoice.planName,
          billingCycle: invoice.billingCycle || 'monthly',
          selectedAddons: addons.map((addon) => addon.key)
        })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not save your trial plan.');
      }

      localStorage.setItem('selected_plan', invoice.planName);
      localStorage.setItem('selected_addons', JSON.stringify(addons.map((addon) => addon.key)));
      localStorage.setItem('selected_services', JSON.stringify(serviceKeys));
      localStorage.setItem('selected_plan_price', String(invoice.totalPrice));
      localStorage.setItem('billing_cycle', invoice.billingCycle || 'monthly');
      await clearOnboarding();

      if (result.trialExpired) {
        navigate('/pricing');
        return;
      }

      navigate('/card-dashbord', { state: getDashboardState() });
    } catch (error) {
      console.error('Could not continue with the free trial:', error);
      setErrorMessage(error.message || 'Could not save your trial plan. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessingAction('');
    }
  };

  const handlePayNow = async () => {
    const token = localStorage.getItem('token') || '';
    if (!token) {
      navigate('/signin');
      return;
    }
    if (!RAZORPAY_KEY_ID || !window.Razorpay) {
      setErrorMessage('Secure checkout is unavailable right now. Please try again in a moment.');
      return;
    }

    setIsProcessing(true);
    setProcessingAction('payment');
    setErrorMessage('');
    try {
      const orderResponse = await fetch(`${PAYMENT_URL}/create-subscription-order`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          planName: invoice.planName,
          billingCycle: invoice.billingCycle || 'monthly',
          selectedAddons: addons.map((addon) => addon.key)
        })
      });
      const orderData = await orderResponse.json();
      const orderInfo = orderData.order;
      const billedPrice = Number(orderData.plan?.totalPrice);

      if (!orderResponse.ok || !orderData.success || !orderInfo?.id || !Number.isFinite(billedPrice) || billedPrice <= 0) {
        throw new Error(orderData.message || 'Could not prepare your invoice for checkout.');
      }

      if (billedPrice !== Number(invoice.totalPrice)) {
        throw new Error(
          `The verified price is ${formatCurrency(billedPrice)}, while this invoice shows ${formatCurrency(invoice.totalPrice)}. Please return to plan selection and review the current price.`
        );
      }

      const checkout = new window.Razorpay({
        key: RAZORPAY_KEY_ID,
        amount: orderInfo.amount,
        currency: orderInfo.currency || 'INR',
        name: 'DigiCard Services',
        description: `${invoice.planName} plan with ${addons.length} add-on(s) and service(s)`,
        order_id: orderInfo.id,
        prefill: { email: invoice.userEmail || localStorage.getItem('user_email') || '' },
        theme: { color: '#2563EB' },
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(`${PAYMENT_URL}/verify-and-activate`, {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                planName: invoice.planName,
                duration: invoice.billingCycle || 'monthly'
              })
            });
            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(verifyData.message || 'Payment verification failed.');
            }

            await clearOnboarding();
            if (verifyData.activationScheduled) {
              navigate('/card-dashbord', {
                state: {
                  activationScheduled: true,
                  scheduledPlan: invoice.planName
                }
              });
            } else {
              localStorage.setItem('selected_plan', invoice.planName);
              localStorage.setItem('selected_addons', JSON.stringify(addons.map((addon) => addon.key)));
              localStorage.setItem('selected_services', JSON.stringify(serviceKeys));
              localStorage.setItem('selected_plan_price', String(billedPrice));
              localStorage.setItem('billing_cycle', invoice.billingCycle || 'monthly');
              navigate('/card-dashbord', { state: getDashboardState(billedPrice) });
            }
          } catch (error) {
            console.error('Subscription payment verification failed:', error);
            setErrorMessage(error.message || 'Payment verification failed. Please contact support if your payment was charged.');
          } finally {
            setIsProcessing(false);
            setProcessingAction('');
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            setProcessingAction('');
          }
        }
      });

      checkout.on('payment.failed', (failure) => {
        setIsProcessing(false);
        setProcessingAction('');
        setErrorMessage(failure.error?.description || 'Payment failed. Please try again.');
      });
      checkout.open();
    } catch (error) {
      console.error('Could not start subscription checkout:', error);
      setErrorMessage(error.message || 'Could not start checkout. Please try again.');
      setIsProcessing(false);
      setProcessingAction('');
    }
  };

  if (!validInvoice) return null;

  const addonTotal = addons.reduce((total, addon) => total + Number(addon.price || 0), 0);
  const recurringAddonTotal = addons
    .filter((addon) => !addon.isOneTime)
    .reduce((total, addon) => total + Number(addon.price || 0), 0);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => navigate('/choose-plan', {
            state: {
              selectedPlan: invoice.planName,
              selectedAddons: addons.map((addon) => addon.key),
              selectedServices: serviceKeys
            }
          })}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to plans
        </button>

        <div className="mb-7 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <FileText size={23} />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Order summary</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">Review your plan</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Check your selected plan and add-ons before choosing how to continue.
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
          <div className="flex flex-col gap-4 bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="text-sm font-semibold text-blue-100">Selected subscription</p>
              <h2 className="mt-1 text-2xl font-extrabold">{invoice.planName}</h2>
              <p className="mt-1 text-sm text-blue-100">Digital identity plan · {invoice.billingCycle || 'monthly'}</p>
            </div>
            <div className="flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
              <BadgeCheck size={17} />
              Plan, add-ons & services
            </div>
          </div>

          <div className={`grid gap-8 p-6 sm:p-8 ${canSkipPayment ? 'md:grid-cols-[1fr_280px]' : 'md:grid-cols-1'}`}>
            <div>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">Invoice details</h3>
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <p className="font-bold text-slate-900">{invoice.planName} plan</p>
                    <p className="mt-1 text-sm text-slate-500">Base plan · billed monthly</p>
                  </div>
                  <p className="font-bold text-slate-900">{formatCurrency(invoice.basePrice)}</p>
                </div>

                {addons.length > 0 ? addons.map((addon) => (
                  <div key={addon.key} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <p className="font-semibold text-slate-800">{addon.name}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {addon.type === 'service'
                          ? 'Monthly service'
                          : addon.isOneTime ? 'One-time add-on' : 'Monthly add-on'}
                      </p>
                    </div>
                    <p className="font-semibold text-slate-800">{formatCurrency(addon.price)}</p>
                  </div>
                )) : (
                  <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    No add-ons selected
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <p className="font-bold text-slate-900">Total due today</p>
                  <p className="text-xl font-black text-blue-700">{formatCurrency(invoice.totalPrice)}</p>
                </div>
                <p className="text-xs leading-5 text-slate-500">
                  Includes {formatCurrency(invoice.basePrice)} for the plan and {formatCurrency(addonTotal)} for selected add-ons and services.
                  {recurringAddonTotal > 0 && ` Monthly recurring plan, add-on, and service amount: ${formatCurrency(Number(invoice.basePrice) + recurringAddonTotal)}.`}
                </p>
              </div>
            </div>

            {canSkipPayment && <aside className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
              <div className="flex items-center gap-2 text-blue-800">
                <CalendarDays size={18} />
                <h3 className="font-bold">Your 7-day trial</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Skip payment to continue with the current free-trial flow. You can manage your subscription later from your account.
              </p>
              <div className="mt-5 flex items-start gap-2 rounded-xl bg-white p-3 text-xs leading-5 text-slate-500">
                <ShieldCheck className="mt-0.5 shrink-0 text-emerald-600" size={16} />
                Paying now charges the displayed amount immediately. Your current trial and its access limits continue; the paid plan term starts when the trial ends. No second charge is made after the trial.
              </div>
            </aside>}
          </div>

          <div className="border-t border-slate-200 bg-slate-50/80 p-6 sm:p-8">
            {errorMessage && (
              <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {errorMessage}
              </div>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {canSkipPayment && (
                <button
                  type="button"
                  onClick={handleSkipPayment}
                  disabled={isProcessing}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Skip payment and continue on free trial
                  <ArrowRight size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={handlePayNow}
                disabled={isProcessing || !checkoutReady}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
              >
                <CreditCard size={17} />
                {isProcessing
                  ? processingAction === 'trial' ? 'Saving trial selection…' : 'Preparing secure checkout…'
                  : `Pay ${formatCurrency(invoice.totalPrice)} now${canSkipPayment ? ' · starts after trial' : ''}`}
              </button>
            </div>
            {!checkoutReady && (
              <p className="mt-3 text-right text-xs text-slate-500">Loading secure payment checkout…</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default SubscriptionInvoice;
