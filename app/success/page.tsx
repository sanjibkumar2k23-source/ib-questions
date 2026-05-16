// app/success/page.tsx
"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/src/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function SuccessPage() {
  const [verificationState, setVerificationState] = useState<"pending" | "verified" | "none">("none");
  const router = useRouter();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push("/auth");
        return;
      }

      const paymentsQuery = query(
        collection(db, "payments"),
        where("userId", "==", user.uid)
      );

      const unsubscribeSnap = onSnapshot(paymentsQuery, (snapshot) => {
        if (!snapshot.empty) {
          const matchedDocs = snapshot.docs.map(d => d.data());
          const isVerified = matchedDocs.some(payment => payment.status === "verified");
          setVerificationState(isVerified ? "verified" : "pending");
        }
      });

      return () => unsubscribeSnap();
    });

    return () => unsubscribeAuth();
  }, [router]);

  return (
    <div className="text-center space-y-6 py-12">
      {verificationState === "pending" && (
        <>
          <div className="w-12 h-12 border-2 border-neutral-300 border-t-black rounded-full animate-spin mx-auto"></div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Verifying Payment Screenshot</h2>
            <p className="text-sm text-neutral-500 max-w-xs mx-auto">
              Our automated administrators are auditing the ledger receipt asset. Premium systems activate natively upon match.
            </p>
          </div>
        </>
      )}

      {verificationState === "verified" && (
        <div className="space-y-4">
          <div className="text-3xl">✓</div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Access Code Dispatched</h2>
            <p className="text-sm text-neutral-500">
              Check your inbox. Clean modular credentials have been routed safely via secure transport APIs.
            </p>
          </div>
          <button
            onClick={() => router.push("/questions")}
            className="mt-4 bg-black text-white text-xs px-6 py-2.5 font-medium hover:bg-neutral-900"
          >
            Return to Core Dashboard
          </button>
        </div>
      )}

      {verificationState === "none" && (
        <p className="text-sm text-neutral-400">Waiting for local validation telemetry pipelines...</p>
      )}
    </div>
  );
}