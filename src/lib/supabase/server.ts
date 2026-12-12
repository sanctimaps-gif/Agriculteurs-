import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

/**
 * Client serveur agissant AU NOM de l'utilisateur (jeton transmis) : les politiques RLS s'appliquent.
 */
export function supabaseForToken(accessToken: string | null): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Client service (contourne RLS). Réservé aux tâches serveur contrôlées
 * (journalisation, imports). Ne JAMAIS l'exposer au navigateur.
 */
export function supabaseService(): SupabaseClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function bearer(req: Request): string | null {
  const h = req.headers.get("authorization");
  return h?.startsWith("Bearer ") ? h.slice(7) : null;
}

/** Renvoie l'utilisateur authentifié et son rôle applicatif, ou null. */
export async function getRequestUser(req: Request): Promise<{ id: string; role: string } | null> {
  const token = bearer(req);
  const sb = supabaseForToken(token);
  if (!sb || !token) return null;
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: profile } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return { id: data.user.id, role: (profile?.role as string) ?? "membre" };
}
