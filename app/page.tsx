// app/page.tsx
"use client";

import { useEffect, useState } from "react";
import { auth } from "../src/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Agar user already logged in hai, to questions par bypass karo
        router.push("/questions");
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return <div className="text-center text-sm font-medium py-12">Loading system pipelines...</div>;
  }

  return (
    <div className="space-y-6 py-16 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-black">IB Prep Portal</h1>
        <p className="text-sm text-neutral-500 max-w-xs mx-auto">
          Master high-intensity Investment Banking interview resources and core financial valuation frameworks.
        </p>
      </div>
      
      <div className="pt-4">
        <button
          onClick={() => router.push("/auth")}
          className="inline-block bg-black text-white text-sm font-medium px-8 py-3 hover:bg-neutral-900 transition rounded-none"
        >
          Get Started
        </button>
      </div>
    </div>
  );
}