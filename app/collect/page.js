"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

const TOTAL_COMMENTS = 10;
const MIN_CHARS = 5;

function generateSessionId() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function CollectPage() {
  const router = useRouter();
  const textareaRef = useRef(null);

  const [sessionId] = useState(() => generateSessionId());
  const [currentIndex, setCurrentIndex] = useState(1);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  useEffect(() => {
    if (!isTransitioning && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [currentIndex, isTransitioning]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  }, []);

  const submitComment = useCallback(async () => {
    const trimmed = commentText.trim();
    if (trimmed.length < MIN_CHARS) {
      showToast(`Comment must be at least ${MIN_CHARS} characters.`, "error");
      return false;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          commentIndex: currentIndex,
          commentText: trimmed,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Something went wrong.", "error");
        setIsSubmitting(false);
        return false;
      }
      return true;
    } catch (err) {
      showToast("Network error. Please try again.", "error");
      setIsSubmitting(false);
      return false;
    }
  }, [commentText, sessionId, currentIndex, showToast]);

  const handleNext = useCallback(async () => {
    const success = await submitComment();
    if (!success) return;

    if (currentIndex >= TOTAL_COMMENTS) {
      router.push(`/thankyou?count=${currentIndex}`);
      return;
    }

    setIsTransitioning(true);
    setTimeout(() => {
      setCommentText("");
      setCurrentIndex((prev) => prev + 1);
      setIsSubmitting(false);
      setIsTransitioning(false);
    }, 300);
  }, [submitComment, currentIndex, router]);

  const progressPercent = ((currentIndex - 1) / TOTAL_COMMENTS) * 100;
  const charCount = commentText.length;
  const isLastComment = currentIndex >= TOTAL_COMMENTS;
  const remaining = TOTAL_COMMENTS - currentIndex + 1;

  return (
    <main className="collect-page">
      {/* Header */}
      <div className="collect-header animate-fade-in">
        <div className="collect-top-row">
          <div className="collect-logo">Hate Shield</div>
          <div className="collect-step-badge">
            {currentIndex} / {TOTAL_COMMENTS}
          </div>
        </div>

        <div className="collect-count">
          Comment <span>{currentIndex}</span> of {TOTAL_COMMENTS}
        </div>

        {/* Progress Bar */}
        <div className="progress-container">
          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <div className="progress-text">
            <span>{Math.round(progressPercent)}% complete</span>
            <span>{remaining} remaining</span>
          </div>
        </div>
      </div>

      {/* Comment Input */}
      <div
        className={`comment-section ${isTransitioning ? "" : "animate-slide-in"}`}
        key={currentIndex}
      >
        <textarea
          ref={textareaRef}
          className="comment-textarea"
          placeholder="Yahan comment likhein... (Write your comment here...)"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          disabled={isSubmitting}
          id="comment-input"
        />

        <div className={`char-count ${charCount > 0 && charCount < MIN_CHARS ? "error" : ""}`}>
          {charCount > 0 && charCount < MIN_CHARS
            ? `${MIN_CHARS - charCount} more characters needed`
            : `${charCount} characters`}
        </div>

        {/* Action Button */}
        <div className="collect-actions">
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={isSubmitting || charCount < MIN_CHARS}
            id="next-btn"
          >
            {isSubmitting ? (
              <><span className="spinner"></span> Saving...</>
            ) : isLastComment ? (
              "Submit Final Comment ✓"
            ) : (
              "Next Comment →"
            )}
          </button>
        </div>
      </div>

      {/* Toast */}
      <div className={`toast ${toast.type} ${toast.show ? "show" : ""}`}>
        {toast.message}
      </div>
    </main>
  );
}
