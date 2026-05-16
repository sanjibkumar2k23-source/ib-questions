"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resendAccessEmail = exports.onPaymentVerified = exports.onUserCreated = void 0;
// functions/src/index.ts
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const functions = require("firebase-functions"); // For background Auth trigger v1 compatibility
const firestoreTrigger = require("firebase-functions/v2/firestore");
const httpsTrigger = require("firebase-functions/v2/https");
const resend_1 = require("resend");
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
// Helper to safely access environment variables
const getResendApiKey = () => process.env.RESEND_KEY || "";
// 1. onUserCreated: Firebase Auth Background Trigger (v1 compatibility style)
exports.onUserCreated = functions.auth.user().onCreate(async (user) => {
    const userRef = db.collection("users").doc(user.uid);
    await userRef.set({
        uid: user.uid,
        email: user.email || "",
        name: user.displayName || "Subscriber",
        hasAccess: false,
        createdAt: Date.now(),
    }, { merge: true });
    if (user.email) {
        const resend = new resend_1.Resend(getResendApiKey());
        try {
            await resend.emails.send({
                from: "IB Prep <portal@yourdomain.com>",
                to: [user.email],
                subject: "Welcome to Premium Track",
                html: `<p>Hello ${user.displayName || "there"},</p><p>Your account is safely initialized. Complete payment mapping sequence to unlock elite tier systems.</p>`,
            });
        }
        catch (err) {
            console.error("Welcome email delivery failure:", err);
        }
    }
});
// 2. onPaymentVerified: Firestore trigger on payments/{paymentId} (v2)
exports.onPaymentVerified = firestoreTrigger.onDocumentUpdated("payments/{paymentId}", async (event) => {
    const nextValue = event.data?.after.data();
    const prevValue = event.data?.before.data();
    if (!nextValue || !prevValue)
        return;
    if (prevValue.status !== "verified" && nextValue.status === "verified") {
        // Generate secure clean alphanumeric credentials
        const segments = Array.from({ length: 8 }, () => Math.floor(Math.random() * 36).toString(36).toUpperCase());
        const accessCode = `IBP-${segments.slice(0, 4).join("")}-${segments.slice(4, 8).join("")}`;
        const userUid = nextValue.userId;
        const userEmail = nextValue.email;
        await db.collection("users").doc(userUid).update({
            hasAccess: true,
            accessCode: accessCode,
        });
        if (userEmail) {
            const resend = new resend_1.Resend(getResendApiKey());
            const portalLink = `https://yourdomain.com/questions`;
            try {
                await resend.emails.send({
                    from: "IB Prep <portal@yourdomain.com>",
                    to: [userEmail],
                    subject: "Your Access Code Is Generated",
                    html: `
            <div style="font-family:sans-serif; max-width:500px; color:#000;">
              <h2>Credentials Initialized Safely</h2>
              <p>Use the absolute key below to trace administrative access across execution blocks:</p>
              <div style="background:#f4f4f4; padding:12px; font-family:monospace; font-size:16px; border-left:3px solid #000; margin:16px 0;">
                ${accessCode}
              </div>
              <a href="${portalLink}" style="display:inline-block; padding:10px 20px; background:#000; color:#fff; text-decoration:none; font-size:14px; font-weight:bold;">
                Unlock Access Now
              </a>
            </div>
          `,
                });
            }
            catch (err) {
                console.error("Transactional mail rendering aborted:", err);
            }
        }
    }
});
// 3. resendAccessEmail: HTTPS Callable checking admin identity (v2)
exports.resendAccessEmail = httpsTrigger.onCall(async (request) => {
    if (!request.auth) {
        throw new httpsTrigger.HttpsError("unauthenticated", "Authentication execution blocked.");
    }
    const adminDoc = await db.collection("admins").doc(request.auth.uid).get();
    if (!adminDoc.exists || adminDoc.data()?.role !== "admin") {
        throw new httpsTrigger.HttpsError("permission-denied", "Operation structural denial.");
    }
    const targetUid = request.data.userId;
    const targetUserDoc = await db.collection("users").doc(targetUid).get();
    if (!targetUserDoc.exists || !targetUserDoc.data()?.accessCode) {
        throw new httpsTrigger.HttpsError("not-found", "Target user code space unallocated.");
    }
    const profile = targetUserDoc.data();
    const resend = new resend_1.Resend(getResendApiKey());
    await resend.emails.send({
        from: "IB Prep <portal@yourdomain.com>",
        to: [profile?.email],
        subject: "Reminder: Premium System Code",
        html: `<p>Your system access parameter: <strong>${profile?.accessCode}</strong></p>`,
    });
    return { success: true, timestamp: Date.now() };
});
//# sourceMappingURL=index.js.map