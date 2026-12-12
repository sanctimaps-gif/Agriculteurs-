import { supabaseService } from "@/lib/supabase/server";

/**
 * Journalisation des échanges IA pour le contrôle qualité (partie 24, administration).
 * Désactivée par défaut : activer avec AI_LOGGING=on. Aucune donnée d'identification
 * (ni IP, ni compte) n'est enregistrée.
 */
export async function logAiExchange(e: { sectionId: string; mode: string; question: string; answer: string; citations: unknown[] }) {
  if (process.env.AI_LOGGING !== "on") return;
  const sb = supabaseService();
  if (!sb) return;
  await sb.from("ai_exchanges").insert({
    section_id: e.sectionId,
    search_mode: e.mode,
    question: e.question.slice(0, 4000),
    answer: e.answer.slice(0, 20000),
    citations: e.citations,
    citation_count: e.citations.length,
    unanswered: e.citations.length === 0,
  });
}
