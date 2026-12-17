import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { after } from "next/server";
import { Pool } from "pg";
import { sendVerificationEmail } from "@/app/_lib/email";

// Admin plugin HTTP routes. Roles are handled only on the server (auth.api in
// server components/actions), so these are closed to the browser.
// disabledPaths is checked only by the /api/auth router, so auth.api still works.
const ADMIN_HTTP_PATHS = [
  "/admin/ban-user",
  "/admin/create-user",
  "/admin/get-user",
  "/admin/has-permission",
  "/admin/impersonate-user",
  "/admin/list-user-sessions",
  "/admin/list-users",
  "/admin/remove-user",
  "/admin/revoke-user-session",
  "/admin/revoke-user-sessions",
  "/admin/set-role",
  "/admin/set-user-password",
  "/admin/stop-impersonating",
  "/admin/unban-user",
  "/admin/update-user",
];

// Sign-in and sign-up run only in server actions (app/_lib/actions.ts), so
// their HTTP routes are closed too. Google's callback and the email
// verification link still go through /api/auth.
const SIGN_IN_HTTP_PATHS = ["/sign-in/email", "/sign-up/email", "/sign-in/social"];

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  disabledPaths: [...ADMIN_HTTP_PATHS, ...SIGN_IN_HTTP_PATHS],
  database: new Pool({ connectionString: process.env.DATABASE_URL }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // no session until the email is confirmed (sign-in returns EMAIL_NOT_VERIFIED)
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    // unverified user tries to sign in -> send a fresh link
    sendOnSignIn: true,
    // clicking the link signs the user in
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60, // 1 hour (the email text says so)
    sendVerificationEmail: async ({ user, url, token }) => {
      await sendVerificationEmail(user.email, user.name, url, token);
    },
  },
  advanced: {
    // Send emails after the response (Next's after()), so sign-up/sign-in
    // don't wait for Resend and the response time doesn't reveal anything.
    backgroundTasks: { handler: (task) => after(task) },
  },
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies the email, so link it to an existing email/password user
      trustedProviders: ["google"],
      // only link Google to an email/password user who has confirmed the email
      requireLocalEmailVerified: true,
    },
  },
  socialProviders: {
    google: {
      prompt: "select_account",
      // copy Google name + profile image onto the user on every Google sign-in
      // (also fills the image for email/password users who linked Google)
      overrideUserInfoOnSignIn: true,
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    // Adds user.role ("user" | "admin"), ban fields and admin APIs (auth.api.setRole, ...)
    admin({ defaultRole: "user", adminRoles: ["admin"] }),
    nextCookies(), // keep last – needed so the OAuth state cookie gets set
  ],
});
