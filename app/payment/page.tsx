// app/payment/page.tsx
"use client";

import { useState, useEffect } from "react";
import { auth, db, storage } from "../../src/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function PaymentPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) router.push("/auth");
      else setCurrentUser(user);
    });
    return () => unsubscribe();
  }, [router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError("File size exceeds operational maximum limit of 5MB.");
        return;
      }
      setError("");
      setFile(selectedFile);
    }
  };

  const handlePaymentSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !currentUser) return;

    setUploading(true);
    const timestamp = Date.now();
    const storagePath = `payment-screenshots/${currentUser.uid}/${timestamp}.jpg`;
    const storageRef = ref(storage, storagePath);

    try {
      const snapshot = await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);

      await addDoc(collection(db, "payments"), {
        userId: currentUser.uid,
        email: currentUser.email || "no-email@auth.com",
        status: "pending",
        amount: 499,
        screenshotUrl: downloadUrl,
        createdAt: timestamp,
      });

      router.push("/success");
    } catch (err) {
      const error = err as Error;
      setError(error.message);
      setUploading(false);
    }
  };

  const upiIntentLink = "upi://pay?pa=merchant-vpa@okaxis&pn=IBPrepPremium&am=499.00&cu=INR";

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold tracking-tight">Complete Premium Upgrade</h2>
        <p className="text-xs text-neutral-500">Secure entry verification cycle</p>
      </div>

      <div className="border border-neutral-200 p-5 rounded space-y-4 bg-neutral-50 text-center">
        <p className="text-sm font-medium">Scan or click below to settle ₹499 transaction fee</p>
        <a
          href={upiIntentLink}
          className="inline-block w-full bg-black text-white text-sm font-semibold py-3 transition hover:bg-neutral-900"
        >
          Pay via Installed UPI Application
        </a>
      </div>

      <form onSubmit={handlePaymentSubmission} className="space-y-4 border border-neutral-200 p-4 rounded">
        <div className="space-y-1">
          <label className="block text-xs font-bold tracking-wider text-neutral-500 uppercase">Upload Transaction Screenshot</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full text-xs text-neutral-600 file:mr-4 file:py-2 file:px-4 file:border file:border-neutral-300 file:bg-white file:text-black hover:file:bg-neutral-50"
            required
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={!file || uploading}
          className="w-full border border-black bg-white text-black py-2.5 text-sm font-medium hover:bg-black hover:text-white disabled:opacity-40 transition"
        >
          {uploading ? "Uploading proof assets..." : "Submit Payment Record"}
        </button>
      </form>
    </div>
  );
}