"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppSelector } from "../../redux/hooks";

function CongratulationsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedPlan = useAppSelector((state) => state.plan.selectedPlan);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  const sourceParam = searchParams.get("source");
  const isFromApp = sourceParam === "app";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ua = navigator.userAgent || "";
      const isMobile = /iPhone|iPad|iPod|Android/i.test(ua);
      setIsMobileDevice(isMobile);
    }
  }, []);

  const handleReturnToApp = () => {
    if (typeof window !== "undefined") {
      // Deep link to Match2Health React Native app
      window.location.href = "myapp://payment-success";
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-black flex flex-col font-sans">
      {/* Top Navbar matching Plans & Payment Details */}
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
            <span className="hidden sm:inline">Secure &amp; Encrypted</span>
            <span className="sm:hidden">Secure</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12 page-smooth-enter">
        <div className="w-full max-w-[540px] bg-white rounded-[16px] border border-gray-200/90 shadow-[0px_4px_20px_rgba(0,0,0,0.06)] p-6 sm:p-8 md:p-10 flex flex-col items-center text-center">
          {/* Confetti & Success Checkmark Image with Pop-In animation */}
          <div className="relative w-full max-w-[320px] sm:max-w-[380px] flex items-center justify-center mb-3 celebration-pop">
            <Image
              src="/congs.png"
              alt="Congratulations on activating your Medicare Hospitals subscription"
              width={500}
              height={221}
              className="w-full h-auto object-contain"
              priority
            />
          </div>

          {/* Heading & Subtitle */}
          <h1 className="text-2xl sm:text-[32px] md:text-[34px] font-bold text-black tracking-tight mb-2">
            Congratulations !
          </h1>
          <p className="text-sm sm:text-base md:text-lg font-medium text-black/70 mb-6 max-w-md leading-relaxed">
            Your Free Trial for{" "}
            <span className="font-bold text-black">
              {selectedPlan?.range ? `${selectedPlan.range} Employees` : "Medicare Hospitals"}
            </span>{" "}
            has been activated successfully.
          </p>

          {/* Features Card Box */}
          <div className="w-full bg-[#F8F8F6] rounded-[12px] border border-gray-200/80 p-5 sm:p-6 flex flex-col gap-3.5 text-left mb-6">
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 20 20" className="w-5 h-5" fill="none">
                  <path
                    d="M4 10L8 14L16 5"
                    stroke="#009937"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-sm sm:text-base font-medium text-black">
                {selectedPlan?.trialText || "14-Day Free Trial Activated"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 20 20" className="w-5 h-5" fill="none">
                  <path
                    d="M4 10L8 14L16 5"
                    stroke="#009937"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-sm sm:text-base font-medium text-black">
                Access to all Premium features immediately
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 20 20" className="w-5 h-5" fill="none">
                  <path
                    d="M4 10L8 14L16 5"
                    stroke="#009937"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-sm sm:text-base font-medium text-black">
                Billing starts automatically after trial
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 20 20" className="w-5 h-5" fill="none">
                  <path
                    d="M4 10L8 14L16 5"
                    stroke="#009937"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-sm sm:text-base font-medium text-black">
                Cancel anytime before renewal
              </span>
            </div>
          </div>

          {/* Action Buttons: Responsive for both Mobile App redirect and Web */}
          {isFromApp || isMobileDevice ? (
            <div className="w-full flex flex-col gap-3 mb-6">
              {/* Primary: Return to Mobile App */}
              <button
                type="button"
                onClick={handleReturnToApp}
                className="w-full h-[52px] sm:h-[58px] bg-[#215935] hover:bg-[#1a472a] active:scale-[0.99] text-white font-bold text-base sm:text-[17px] rounded-[9.6px] shadow-[0px_4px_10px_rgba(33,89,53,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2.5 btn-spring"
              >
                <svg
                  className="w-5 h-5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <rect x="5" y="2" width="14" height="20" rx="2" />
                  <line x1="12" y1="18" x2="12" y2="18.01" />
                </svg>
                <span>Return to Match2Health App</span>
              </button>

              {/* Secondary: Open Web Dashboard */}
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="w-full h-[48px] sm:h-[52px] bg-white border border-gray-300 hover:bg-gray-50 active:scale-[0.99] text-black/85 font-semibold text-sm sm:text-base rounded-[9.6px] transition-all cursor-pointer flex items-center justify-center"
              >
                Continue to Web Dashboard
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="w-full h-[54px] sm:h-[58px] bg-[#215935] hover:bg-[#1a472a] active:scale-[0.99] text-white font-bold text-base sm:text-lg tracking-wide rounded-[9.6px] shadow-[0px_4px_8px_rgba(0,0,0,0.2)] transition-all cursor-pointer flex items-center justify-center mb-6 btn-spring"
            >
              Go to Dashboard
            </button>
          )}

          {/* Security Guarantee Footer */}
          <div className="flex items-center justify-center gap-2 text-black/60">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 text-black/70"
              viewBox="0 0 20 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="2" y="9" width="16" height="11" rx="2" />
              <path d="M5 9V6a5 5 0 0110 0v3" />
            </svg>
            <span className="text-xs sm:text-sm font-medium tracking-[0.01em]">
              Your payment is encrypted and 100% secure
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CongratulationsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-[#215935] border-t-transparent rounded-full" />
        </div>
      }
    >
      <CongratulationsContent />
    </Suspense>
  );
}
