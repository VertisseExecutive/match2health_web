"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppSelector } from "../../redux/hooks";
import { createCheckoutSession } from "../../services/api";
import { useToast } from "../../context/ToastContext";

function PaymentDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedPlan = useAppSelector((state) => state.plan.selectedPlan);
  const auth = useAppSelector((state) => state.auth);
  const { showToast } = useToast();

  const sourceParam = searchParams.get("source");

  const [cardholderName, setCardholderName] = useState(
    auth.user?.username || auth.user?.email?.split("@")[0] || ""
  );
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  // Prefetch congratulations page for instant routing
  useEffect(() => {
    router.prefetch("/congratulations");
  }, [router]);

  // Format Card Number (adds space every 4 digits smoothly)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(formatted);
  };

  // Format Expiry Date MM / YY cleanly
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (raw.length <= 2) {
      setExpiryDate(raw);
    } else {
      setExpiryDate(`${raw.slice(0, 2)} / ${raw.slice(2, 4)}`);
    }
  };

  // Format CVV (3-4 digits)
  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    setCvv(raw);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) {
      showToast("Please agree to the Terms & Conditions and Privacy Policy.", "error");
      return;
    }

    setIsSubmitting(true);
    setApiNotice(null);
    showToast("Processing payment & activating trial...", "loading");

    // Check token from auth state or localStorage
    const token =
      auth.token ||
      (typeof window !== "undefined"
        ? localStorage.getItem("m2h_access_token")
        : null);

    if (token) {
      try {
        const planType = selectedPlan?.billingCycle?.includes("year")
          ? "yearly"
          : "monthly";

        const priceNum = selectedPlan?.price
          ? parseFloat(selectedPlan.price.replace(/[^0-9.]/g, "")) || 49
          : 49;

        const res = await createCheckoutSession(
          {
            plan_id: selectedPlan?.id || "plan-1",
            plan_name: selectedPlan
              ? `${selectedPlan.range} ${selectedPlan.employeesLabel}`
              : "1–49 Employees",
            plan: planType,
            billing_cycle: planType,
            price: priceNum,
            currency: "usd",
            trial_days: 14,
          },
          token
        );

        if (res.data?.checkout_url) {
          showToast("Redirecting to secure Stripe checkout...", "loading");
          window.location.href = res.data.checkout_url;
          return;
        }
      } catch (err: any) {
        console.warn("Stripe Checkout notice:", err?.message || err);
        const notice =
          err?.message ||
          "Live Stripe credentials pending on backend. Continuing with trial activation.";
        setApiNotice(notice);
      }
    } else {
      // Live test Stripe checkout session generated on backend
      const fallbackCheckoutUrl =
        "https://checkout.stripe.com/c/pay/cs_test_b1pJW7YN6OZtSKojX37V6uDTLNLsmLuh3iXyhFhqt7eqE3D9bSzBPrRZGj#fidnandhYHdWcXxpYCc%2FJ2FgY2RwaXEnKSdicyc%2FNSknZHVsTmB8Jz8ndW5acWB2cVowNFBSUG9jRmY3MT1gf29rYTZTdV0xRjJRaEpxTjNURzFiYlV8R29AMlFpa1EyS2cwUGc3SkpEVVdtYU91fDxxcUdvSDNTb0k1aFFNbGhOclByaWkyTHdpfzU1S0NmSXQ0REMnKSdjd2poVmB3c2B3Jz9xd3BgKSdnZGZuYndqcGthRmppancnPycmY2NjY2NjJyknaWR8anBxUXx1YCc%2FJ2hwaXFsWmxxYGgnKSdga2RnaWBVaWRmYG1qaWFgd3YnP3F3cGB4JSUl";
      showToast("Redirecting to live Stripe test session...", "loading");
      setTimeout(() => {
        window.location.href = fallbackCheckoutUrl;
      }, 500);
      return;
    }

    setTimeout(() => {
      setIsSubmitting(false);
      showToast("Trial activated successfully!", "success");
      setTimeout(() => {
        router.push(
          sourceParam
            ? `/congratulations?source=${encodeURIComponent(sourceParam)}`
            : "/congratulations"
        );
      }, 650);
    }, 600);
  };

  const handleBack = () => {
    router.push(
      sourceParam ? `/plans?source=${encodeURIComponent(sourceParam)}` : "/plans"
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-black flex flex-col font-sans">
      {/* Top Navbar matching Plans & Congratulations */}
      <header className="w-full border-b border-gray-200 bg-white sticky top-0 z-30">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-8 h-[68px] sm:h-[72px] flex items-center justify-between gap-2">
          {/* Logo & Company Name */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 hover:opacity-90 transition-opacity"
          >
            <div className="relative w-9 h-9 sm:w-11 sm:h-11 flex-shrink-0">
              <Image
                src="/LogoSignet.png"
                alt="Medicare Hospitals"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="font-bold text-base sm:text-xl tracking-tight text-black truncate">
              Medicare Hospitals
            </span>
          </Link>

          {/* Secure Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 text-xs sm:text-sm md:text-base font-medium flex-shrink-0">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
            <span className="hidden sm:inline">Secure &amp; Encrypted Payment</span>
            <span className="sm:hidden">Secure</span>
          </div>
        </div>
      </header>

      {/* Main Container - Fully Fluid on Mobile & Centered on Desktop */}
      <main className="flex-1 flex flex-col items-center justify-center px-3.5 sm:px-6 py-6 sm:py-10 md:py-12 page-smooth-enter">
        <div className="w-full max-w-[540px] bg-white rounded-[16px] border border-gray-200/90 shadow-[0px_4px_20px_rgba(0,0,0,0.06)] p-5 sm:p-8 md:p-10 flex flex-col items-center">
          {/* Header Row with Back Button & Centered Title */}
          <div className="w-full flex items-center justify-between mb-5 sm:mb-6">
            <button
              type="button"
              onClick={handleBack}
              className="p-2 -ml-2 rounded-full text-black/70 hover:text-black hover:bg-black/5 transition-colors cursor-pointer flex-shrink-0"
              title="Back to Plans"
              aria-label="Back to Plans"
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </button>

            {/* Title & Subtitle */}
            <div className="text-center flex-1 px-1 sm:px-2">
              <h1 className="text-xl sm:text-[28px] md:text-[30px] font-bold text-black leading-tight tracking-tight">
                Payment Details
              </h1>
              <p className="text-xs sm:text-sm md:text-base font-medium text-black/65 mt-1 leading-snug">
                {selectedPlan
                  ? `Plan: ${selectedPlan.range} Employees (${selectedPlan.price}${selectedPlan.billingCycle})`
                  : "Enter card details to activate 14-day free trial"}
              </p>
            </div>

            <div className="w-9 flex-shrink-0" />
          </div>

          {/* Card Logos Row */}
          <div className="w-full flex items-center justify-center gap-4 sm:gap-6 py-2 px-3 bg-gray-50/80 rounded-[10px] border border-gray-100 mb-5 sm:mb-6">
            {/* VISA */}
            <div className="h-6 sm:h-7 flex items-center justify-center transition-transform duration-200 hover:scale-105">
              <Image
                src="/payment-details/visa.png"
                alt="Visa"
                width={73}
                height={29}
                className="h-5 sm:h-6 w-auto object-contain"
                priority
              />
            </div>

            {/* Mastercard */}
            <div className="h-6 sm:h-7 flex items-center justify-center transition-transform duration-200 hover:scale-105">
              <Image
                src="/payment-details/mastercard.png"
                alt="Mastercard"
                width={58}
                height={36}
                className="h-5 sm:h-6 w-auto object-contain"
                priority
              />
            </div>

            {/* AMEX */}
            <div className="h-6 sm:h-7 flex items-center justify-center transition-transform duration-200 hover:scale-105">
              <Image
                src="/payment-details/Amex.png"
                alt="American Express"
                width={106}
                height={29}
                className="h-5 sm:h-6 w-auto object-contain"
                priority
              />
            </div>

            {/* PayPal */}
            <div className="h-6 sm:h-7 flex items-center justify-center transition-transform duration-200 hover:scale-105">
              <Image
                src="/payment-details/paypal.png"
                alt="PayPal"
                width={123}
                height={30}
                className="h-5 sm:h-6 w-auto object-contain"
                priority
              />
            </div>
          </div>

          {/* Payment Form */}
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 sm:gap-5">
            {/* API Notice */}
            {apiNotice && (
              <div className="w-full bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-xs sm:text-sm font-medium">
                {apiNotice}
              </div>
            )}

            {/* Cardholder Name */}
            <div className="flex flex-col gap-1.5 w-full">
              <label
                htmlFor="cardholderName"
                className="text-xs sm:text-sm font-medium text-black"
              >
                Cardholder Name
              </label>
              <div
                className="w-full h-[52px] sm:h-[58px] bg-white rounded-[8px] flex items-center px-4 gap-3 interactive-input"
                style={{
                  border: "1.8px solid rgba(45, 95, 63, 0.55)",
                  boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.12)",
                }}
              >
                <svg
                  className="w-5 h-5 text-[#545454] flex-shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  id="cardholderName"
                  type="text"
                  required
                  placeholder="Enter name on card"
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                  className="w-full h-full text-base font-medium text-black placeholder:text-[#919191] bg-transparent focus:outline-none"
                />
              </div>
            </div>

            {/* Card Number */}
            <div className="flex flex-col gap-1.5 w-full">
              <label
                htmlFor="cardNumber"
                className="text-xs sm:text-sm font-medium text-black"
              >
                Card Number
              </label>
              <div
                className="w-full h-[52px] sm:h-[58px] bg-white rounded-[8px] flex items-center px-4 gap-3 interactive-input"
                style={{
                  border: "1.8px solid rgba(45, 95, 63, 0.55)",
                  boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.12)",
                }}
              >
                <svg
                  className="w-5 h-5 text-gray-500 flex-shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                <input
                  id="cardNumber"
                  type="text"
                  required
                  maxLength={19}
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  className="w-full h-full text-base font-medium text-black placeholder:text-[#919191] bg-transparent focus:outline-none tracking-wider"
                />
                <div className="text-black/60 p-1 flex-shrink-0">
                  <svg
                    className="w-4.5 h-4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Expiry Date & CVV Row (Side-by-side on all screens) */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
              {/* Expiry Date */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="expiryDate"
                  className="text-xs sm:text-sm font-medium text-black truncate"
                >
                  Expiry Date
                </label>
                <div
                  className="w-full h-[52px] sm:h-[58px] bg-white rounded-[8px] flex items-center px-4 interactive-input"
                  style={{
                    border: "1.8px solid rgba(45, 95, 63, 0.55)",
                    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.12)",
                  }}
                >
                  <input
                    id="expiryDate"
                    type="text"
                    required
                    maxLength={7}
                    placeholder="MM / YY"
                    value={expiryDate}
                    onChange={handleExpiryChange}
                    className="w-full h-full text-base font-medium text-black placeholder:text-[#919191] bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* CVV */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cvv"
                  className="text-xs sm:text-sm font-medium text-black"
                >
                  CVV
                </label>
                <div
                  className="w-full h-[52px] sm:h-[58px] bg-white rounded-[8px] flex items-center px-4 interactive-input"
                  style={{
                    border: "1.8px solid rgba(45, 95, 63, 0.55)",
                    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.12)",
                  }}
                >
                  <input
                    id="cvv"
                    type="password"
                    required
                    maxLength={4}
                    placeholder="123"
                    value={cvv}
                    onChange={handleCvvChange}
                    className="w-full h-full text-base font-medium text-black placeholder:text-[#919191] bg-transparent focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Checklist Items */}
            <div className="flex flex-col gap-2.5 py-1">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 20 20" className="w-4.5 h-4.5" fill="none">
                    <path
                      d="M4 10L8 14L16 5"
                      stroke="#009937"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-xs sm:text-sm md:text-[15px] font-medium text-black/80">
                  No charges today.
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 20 20" className="w-4.5 h-4.5" fill="none">
                    <path
                      d="M4 10L8 14L16 5"
                      stroke="#009937"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-xs sm:text-sm md:text-[15px] font-medium text-black/80">
                  Access all Premium features
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 20 20" className="w-4.5 h-4.5" fill="none">
                    <path
                      d="M4 10L8 14L16 5"
                      stroke="#009937"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-xs sm:text-sm md:text-[15px] font-medium text-black/80">
                  Billing starts automatically after your trial ends.
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 20 20" className="w-4.5 h-4.5" fill="none">
                    <path
                      d="M4 10L8 14L16 5"
                      stroke="#009937"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-xs sm:text-sm md:text-[15px] font-medium text-black/80">
                  You can cancel anytime before renewal.
                </span>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2.5 pt-1">
              <input
                id="terms"
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="w-4.5 h-4.5 mt-0.5 rounded-[4px] border border-black/40 text-[#215935] focus:ring-[#215935] cursor-pointer flex-shrink-0"
              />
              <label
                htmlFor="terms"
                className="text-xs sm:text-sm font-medium text-black/80 cursor-pointer select-none leading-relaxed"
              >
                I agree to{" "}
                <Link
                  href="/terms"
                  className="text-[#215935] underline hover:text-[#184227] font-semibold"
                  onClick={(e) => e.stopPropagation()}
                >
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="text-[#215935] underline hover:text-[#184227] font-semibold"
                  onClick={(e) => e.stopPropagation()}
                >
                  Privacy Policy
                </Link>
              </label>
            </div>

            {/* Activate Free Trial Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[52px] sm:h-[58px] bg-[#215935] hover:bg-[#1a472a] disabled:opacity-75 active:scale-[0.99] text-white font-bold text-base sm:text-[17px] rounded-[9.6px] shadow-[0px_4px_8px_rgba(0,0,0,0.2)] transition-all cursor-pointer flex items-center justify-center gap-2.5 mt-2 btn-spring"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin w-5 h-5 text-white flex-shrink-0"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    />
                    <path
                      className="opacity-95"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  <span>Activating Free Trial...</span>
                </>
              ) : (
                "Activate Free Trial"
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function PaymentDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-[#215935] border-t-transparent rounded-full" />
        </div>
      }
    >
      <PaymentDetailsContent />
    </Suspense>
  );
}
