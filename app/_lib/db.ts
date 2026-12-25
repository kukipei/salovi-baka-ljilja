import "server-only";

import { Pool } from "pg";

// Direct Postgres connection, shared by Better Auth and the order transaction
// (supabase-js can't run transactions).
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
