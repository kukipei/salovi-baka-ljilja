import { createAuthClient } from "better-auth/react";

// Browser-side Better Auth client. Its calls go through /api/auth, where
// Better Auth's rate limiting applies (server actions calling auth.api skip it).
export const authClient = createAuthClient();
