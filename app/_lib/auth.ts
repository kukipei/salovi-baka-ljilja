import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { Pool } from "pg";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: new Pool({ connectionString: process.env.DATABASE_URL }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies the email, so link it to an existing email/password user
      trustedProviders: ["google"],
      // email/password users aren't verified (no email verification set up yet)
      requireLocalEmailVerified: false,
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
  hooks: {
    // Server-side name check for email sign-up (the form calls /api/auth directly)
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const name = String(ctx.body?.name ?? "").trim();
      if (name.length < 2) {
        throw new APIError("BAD_REQUEST", {
          code: "NAME_TOO_SHORT",
          message: "Name must be at least 2 characters",
        });
      }
    }),
  },
  plugins: [nextCookies()], // keep last – needed so the OAuth state cookie gets set
});
