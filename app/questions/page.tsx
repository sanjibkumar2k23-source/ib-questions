// app/questions/page.tsx
"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/src/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function QuestionsPage() {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push("/auth");
        return;
      }

      const userDocRef = doc(db, "users", user.uid);
      const unsubscribeDoc = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists() && docSnap.data().hasAccess) {
          setHasAccess(true);
        } else {
          setHasAccess(false);
        }
        setLoading(false);
      });

      return () => unsubscribeDoc();
    });

    return () => unsubscribeAuth();
  }, [router]);

  if (loading) return <div className="text-center text-sm font-medium py-12">Loading setup...</div>;

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight">Investment Banking Interview Prep</h2>
        <p className="text-xs text-neutral-500">Core financial evaluation structures</p>
      </div>

      <div className="border border-neutral-200 p-4 rounded bg-white space-y-2">
        <span className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">Question 1 (Free Preview)</span>
        <p className="text-sm font-medium text-black">
          Walk me through a Discounted Cash Flow (DCF) model from free cash flows down to enterprise value.
        </p>
        <div className="text-xs text-neutral-600 bg-neutral-50 p-3 border-l-2 border-black mt-2">
          Start with project EBIT, adjust for taxes, add back non-cash charges like D&A, subtract CapEx and changes in Net Working Capital to arrive at Unlevered Free Cash Flows. Discount these using WACC.
        </div>
      </div>

      <div className="relative border border-neutral-200 p-4 rounded bg-white">
        {!hasAccess && (
          <div className="absolute inset-0 bg-neutral-50/60 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center z-10">
            <p className="text-sm font-semibold text-black mb-2">Premium Interview Content Locked</p>
            <button
              onClick={() => router.push("/payment")}
              className="bg-black text-white text-xs px-4 py-2 font-medium hover:bg-neutral-900 transition"
            >
              Unlock All Questions (₹499)
            </button>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-neutral-400 uppercase">Question 2 (Premium)</span>
            <p className="text-sm font-medium">Why would two companies with identical operational results have different P/E multiples?</p>
          </div>
          <hr className="border-neutral-100" />
          <div className="space-y-1">
            <span className="text-xs font-semibold text-neutral-400 uppercase">Question 3 (Premium)</span>
            <p className="text-sm font-medium">Calculate the enterprise value impact if net working capital suddenly expands by 10M.</p>
          </div>
        </div>
      </div>
    </div>
  );
}