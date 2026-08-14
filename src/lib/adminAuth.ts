/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getSupabase, setAdminToken } from './supabaseClient';

const STORAGE_KEY = 'taroada_admin_token';

interface TokenPayload {
  sub: string;
  username: string;
  role: string;
  iat: number;
  exp: number;
}

function decodePayload(token: string): TokenPayload | null {
  try {
    const [, payloadB64] = token.split('.');
    const json = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isExpired(payload: TokenPayload | null): boolean {
  if (!payload) return true;
  return payload.exp * 1000 <= Date.now();
}

/** Restores a previously saved session (if any and still valid) on app boot. */
export function restoreAdminSession(): boolean {
  const token = localStorage.getItem(STORAGE_KEY);
  if (!token) return false;
  const payload = decodePayload(token);
  if (isExpired(payload)) {
    localStorage.removeItem(STORAGE_KEY);
    return false;
  }
  setAdminToken(token);
  return true;
}

/** Calls the login_admin() RPC (custom admin_users table, not Supabase Auth). */
export async function loginAdmin(username: string, password: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc('login_admin', {
    p_username: username,
    p_password: password,
  });

  if (error || !data) {
    return false;
  }

  const token = data as string;
  localStorage.setItem(STORAGE_KEY, token);
  setAdminToken(token);
  return true;
}

export function logoutAdmin() {
  localStorage.removeItem(STORAGE_KEY);
  setAdminToken(null);
}
