import { NextResponse } from "next/server";

/**
 * Simple in-memory rate limiter.
 * Limits each IP to 20 requests per minute.
 */
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000;
const MAX_REQUESTS = 20;

function isRateLimited(ip) {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now - record.start > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, { start: now, count: 1 });
    return false;
  }
  if (record.count >= MAX_REQUESTS) return true;
  record.count++;
  return false;
}

// Clean up stale entries every 5 minutes
if (typeof globalThis.__rateLimitCleanup === "undefined") {
  globalThis.__rateLimitCleanup = setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimitMap) {
      if (now - record.start > RATE_LIMIT_WINDOW) rateLimitMap.delete(ip);
    }
  }, 5 * 60 * 1000);
}

export async function POST(request) {
  try {
    // Rate limiting
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { sessionId, commentIndex, commentText } = body;

    // Validation
    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json(
        { error: "Valid session ID is required." },
        { status: 400 }
      );
    }

    if (!commentIndex || typeof commentIndex !== "number" || commentIndex < 1 || commentIndex > 10) {
      return NextResponse.json(
        { error: "Comment index must be between 1 and 10." },
        { status: 400 }
      );
    }

    if (!commentText || typeof commentText !== "string") {
      return NextResponse.json(
        { error: "Comment text is required." },
        { status: 400 }
      );
    }

    const trimmed = commentText.trim();
    if (trimmed.length < 5) {
      return NextResponse.json(
        { error: "Comment must be at least 5 characters." },
        { status: 400 }
      );
    }

    // Send to Google Sheets via Apps Script
    const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;
    if (!GOOGLE_SCRIPT_URL) {
      console.error("GOOGLE_SCRIPT_URL environment variable is not set");
      return NextResponse.json(
        { error: "Server configuration error." },
        { status: 500 }
      );
    }

    const timestamp = new Date().toISOString();

    const gsRes = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submitComment",
        sessionId,
        commentIndex,
        commentText: trimmed,
        timestamp,
      }),
    });

    if (!gsRes.ok) {
      console.error("Google Sheets error:", gsRes.status);
      return NextResponse.json(
        { error: "Failed to save. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Comment saved successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error saving comment:", error);
    return NextResponse.json(
      { error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
