import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="landing-page">
      {/* Badge */}
      <div className="landing-badge animate-fade-in-up delay-1">
        <span className="dot"></span>
        Accepting Contributions
      </div>

      {/* Title */}
      <h1 className="landing-title animate-fade-in-up delay-2">
        <span className="text-gradient">Hate Shield</span>
      </h1>

      {/* Subtitle */}
      <p className="landing-subtitle animate-fade-in-up delay-3">
        Help us build a safer social media experience by contributing to our
        academic research on hate speech detection in Roman Urdu.
      </p>

      {/* Consent Card */}
      <div className="glass-card consent-card animate-fade-in-up delay-3">
        <div className="consent-header">
          <span className="consent-icon">🔒</span>
          Ethics &amp; Privacy Notice
        </div>
        <p>
          This project is part of a Final Year Project (FYP) at{" "}
          <strong>COMSATS University Islamabad</strong>. All data collected is{" "}
          <strong>completely anonymous</strong> — no names, emails, or personal
          information is stored. Your contributions will only be used for
          academic research to improve hate speech detection on social media.
        </p>
      </div>

      {/* Instruction Box */}
      <div className="instruction-box animate-fade-in-up delay-4">
        <div className="instruction-label">📝 What to do</div>
        <p>
          Submit 10 hateful or toxic comments that you have seen or heard on
          Pakistani social media. Write them in Roman Urdu or mixed Roman Urdu +
          English, exactly as they are.
        </p>
      </div>

      {/* CTA Button */}
      <div className="landing-cta animate-fade-in-up delay-5">
        <Link href="/collect" className="btn btn-primary btn-lg" id="start-btn">
          Start Contributing →
        </Link>
      </div>

      {/* Footer */}
      <p className="landing-footer animate-fade-in delay-5">
        A research initiative by COMSATS University Islamabad
      </p>
    </main>
  );
}
