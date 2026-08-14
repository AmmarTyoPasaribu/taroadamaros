/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getSupabase } from './supabaseClient';

const PUBLIC_BUCKET = 'taroada-public';
const ATTACHMENTS_BUCKET = 'taroada-attachments';

function safeFileName(file: File): string {
  const ext = file.name.includes('.') ? file.name.split('.').pop() : '';
  const base = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .slice(0, 60);
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return ext ? `${base}-${unique}.${ext}` : `${base}-${unique}`;
}

/**
 * Uploads an admin-managed file (news/gallery/umkm/infografis images,
 * publication/PPID PDFs) to the public bucket and returns its public URL.
 * Requires a valid admin session — the write is enforced by Storage RLS.
 */
export async function uploadPublicFile(file: File, folder: string): Promise<string> {
  const path = `${folder}/${safeFileName(file)}`;
  const { error } = await getSupabase()
    .storage.from(PUBLIC_BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (error) {
    throw new Error(`Gagal mengunggah file: ${error.message}`);
  }

  const { data } = getSupabase().storage.from(PUBLIC_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Uploads a citizen-submitted complaint attachment to the private bucket.
 * Anyone may upload (no admin session needed), but only an admin session can
 * later read it back — returns the storage path, not a public URL.
 */
export async function uploadAttachment(file: File): Promise<string> {
  const path = `pengaduan/${safeFileName(file)}`;
  const { error } = await getSupabase()
    .storage.from(ATTACHMENTS_BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (error) {
    throw new Error(`Gagal mengunggah lampiran: ${error.message}`);
  }

  return path;
}

/** Generates a temporary signed URL so an admin can view a complaint attachment. */
export async function getAttachmentSignedUrl(path: string, expiresInSeconds = 300): Promise<string | null> {
  const { data, error } = await getSupabase()
    .storage.from(ATTACHMENTS_BUCKET)
    .createSignedUrl(path, expiresInSeconds);

  if (error) return null;
  return data.signedUrl;
}
