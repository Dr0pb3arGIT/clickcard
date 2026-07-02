import { redirect } from 'next/navigation';
import { createClient, hasSupabaseEnv } from './supabase/server';

export async function getUser() {
  if (!hasSupabaseEnv()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/login');
  return user;
}

export function isAdmin(email?: string | null) {
  return !!email && (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).includes(email.toLowerCase());
}
