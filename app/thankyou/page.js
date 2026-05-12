"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ThankYouContent() {
  const searchParams = useSearchParams();
  const count = searchParams.get("count") || "10";

  return (
    <main className="thankyou-page">
      {/* Animated Checkmark */}
      <div className="checkmark-circle">
        <svg viewBox="0 0 52 52">
          <path
            className="checkmark-path"
            d="M14 27l7 7 16-16"
          />
        </svg>
      </div>

      {/* Title */}
      <h1 className="thankyou-title animate-fade-in-up delay-2">
        <span className="text-gradient">Thank You!</span>
      </h1>

      {/* Subtitle */}
      <p className="thankyou-subtitle animate-fade-in-up delay-3">
        Your contribution has been recorded successfully. Every comment helps us
        build better hate speech detection for Pakistani social media.
      </p>

      {/* Comment Count Badge */}
      <div className="thankyou-count animate-fade-in-up delay-4">
        ✅ {count} comments submitted
      </div>

      {/* Final Message */}
      <p className="thankyou-message animate-fade-in-up delay-5">
        Your responses are completely anonymous and will only be used for
        academic research at COMSATS University Islamabad. Thank you for making
        social media a safer place.
      </p>
    </main>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense
      fallback={
        <main className="thankyou-page">
          <div className="checkmark-circle">
            <svg viewBox="0 0 52 52">
              <path className="checkmark-path" d="M14 27l7 7 16-16" />
            </svg>
          </div>
          <h1 className="thankyou-title">
            <span className="text-gradient">Thank You!</span>
          </h1>
        </main>
      }
    >
      <ThankYouContent />
    </Suspense>
  );
}
