// app/auth/page.tsx
"use client";

import { useState } from "react";
import { auth, googleProvider } from "../../src/lib/firebase";
import { signInWithPopup, signInWithPhoneNumber, sendSignInLinkToEmail, RecaptchaVerifier, ConfirmationResult } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<"google" | "email" | "phone">("google");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleGoogleAuth = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      router.push("/questions");
    } catch (err) {
      const error = err as Error;
      setMessage(error.message);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const actionCodeSettings = {
      url: window.location.origin + "/questions",
      handleCodeInApp: true,
    };
    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem("emailForSignIn", email);
      setMessage("Magic link sent! Check your inbox.");
    } catch (err) {
      const error = err as Error;
      setMessage(error.message);
    }
  };

  const setupRecaptcha = () => {
    const win = window as unknown as { recaptchaVerifier?: RecaptchaVerifier };
    if (!win.recaptchaVerifier) {
      win.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
      });
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setupRecaptcha();
    const win = window as unknown as { recaptchaVerifier: RecaptchaVerifier };
    const appVerifier = win.recaptchaVerifier;
    try {
      const confirmation = await signInWithPhoneNumber(auth, phone, appVerifier);
      setConfirmationResult(confirmation);
      setMessage("OTP sent to your phone number.");
    } catch (err) {
      const error = err as Error;
      setMessage(error.message);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    try {
      await confirmationResult.confirm(otp);
      router.push("/questions");
    } catch (err) {
      const error = err as Error;
      setMessage(error.message);
    }
  };

  return (
    <div className="space-y-8 py-12">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Access Dashboard</h1>
        <p className="text-sm text-neutral-500">Sign in to continue your preparation</p>
      </div>

      <div className="flex border-b border-neutral-200">
        {(["google", "email", "phone"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setMessage(""); }}
            className={`flex-1 pb-2 text-sm font-medium capitalize ${
              activeTab === tab ? "border-b-2 border-black text-black" : "text-neutral-400"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {message && <p className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded border border-neutral-200">{message}</p>}

      {activeTab === "google" && (
        <button
          onClick={handleGoogleAuth}
          className="w-full flex items-center justify-center gap-2 border border-black bg-black text-white py-2.5 px-4 text-sm font-medium hover:bg-neutral-900 transition"
        >
          Continue with Google
        </button>
      )}

      {activeTab === "email" && (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="name@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-neutral-300 p-2.5 text-sm focus:outline-none focus:border-black"
            required
          />
          <button type="submit" className="w-full bg-black text-white py-2.5 text-sm font-medium">
            Send Access Link
          </button>
        </form>
      )}

      {activeTab === "phone" && (
        <div className="space-y-4">
          {!confirmationResult ? (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <input
                type="tel"
                placeholder="+919876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-neutral-300 p-2.5 text-sm focus:outline-none focus:border-black"
                required
              />
              <button type="submit" className="w-full bg-black text-white py-2.5 text-sm font-medium">
                Send OTP Code
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full border border-neutral-300 p-2.5 text-sm focus:outline-none focus:border-black"
                required
              />
              <button type="submit" className="w-full bg-black text-white py-2.5 text-sm font-medium">
                Verify OTP
              </button>
            </form>
          )}
          <div id="recaptcha-container"></div>
        </div>
      )}
    </div>
  );
}