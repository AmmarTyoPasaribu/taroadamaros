/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diset. Salin .env.example ke .env.local dan isi kredensial Supabase Anda.'
  );
}

// The app does not use Supabase Auth. Admin sessions are a custom JWT minted
// by the `login_admin` Postgres function. We attach it as a plain header on
// every request so RLS policies can read it via current_setting('request.headers').
// Because the header is only known after login, we rebuild the client whenever
// the token changes instead of trying to mutate headers on an existing client.
let currentToken: string | null = null;
let client: SupabaseClient = buildClient(null);

function buildClient(token: string | null): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
    global: {
      headers: token ? { 'x-admin-token': token } : {},
    },
  });
}

export function getSupabase(): SupabaseClient {
  return client;
}

export function setAdminToken(token: string | null) {
  if (token === currentToken) return;
  currentToken = token;
  client = buildClient(token);
}
