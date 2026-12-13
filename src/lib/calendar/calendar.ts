import { z } from "zod";
import raw from "../../../contenus/calendrier-echeances.json";

export const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
export type PhaseKind = "semis" | "recolte" | "floraison" | "entretien";
export interface CropPhase { kind: PhaseKind; label: string; months: number[] }
export interface CropCalendar { slug: string; name: string; territory: string; phases: CropPhase[] }

const r = (a: number, b: number): number[] => (a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [...r(a, 12), ...r(1, b)]);
const p = (kind: PhaseKind, label: string, a: number, b = a): CropPhase => ({ kind, label, months: r(a, b) });

/**
 * Périodes indicatives transcrites des fiches cultures d'AgriTerre (champ « Calendrier cultural »).
 * Seules les périodes exprimées en mois dans la fiche sont transcrites ; les mentions vagues
 * (« au printemps ») restent dans le texte de la fiche. Elles varient selon la région, l'année et la variété.
 */
export const CROP_CALENDARS: CropCalendar[] = [
  { slug: "ble-tendre", name: "Blé tendre d'hiver", territory: "France métropolitaine", phases: [p("semis", "Semis", 10, 11), p("floraison", "Épiaison", 5), p("recolte", "Récolte", 6, 7)] },
  { slug: "ble-dur", name: "Blé dur", territory: "Sud de la France", phases: [p("semis", "Semis", 10, 12), p("recolte", "Récolte", 6, 7)] },
  { slug: "orge", name: "Orge d'hiver", territory: "France", phases: [p("semis", "Semis", 9, 10), p("recolte", "Récolte", 6, 7)] },
  { slug: "orge", name: "Orge de printemps", territory: "France", phases: [p("semis", "Semis", 2, 3), p("recolte", "Récolte", 7)] },
  { slug: "mais", name: "Maïs", territory: "France", phases: [p("semis", "Semis", 4, 5), p("floraison", "Floraison", 7), p("recolte", "Récolte (fourrage puis grain)", 9, 11)] },
  { slug: "riz", name: "Riz", territory: "Camargue", phases: [p("semis", "Semis", 4, 5), p("recolte", "Récolte", 9, 10)] },
  { slug: "colza", name: "Colza", territory: "France", phases: [p("semis", "Semis", 8, 9), p("floraison", "Floraison", 4), p("recolte", "Récolte", 7)] },
  { slug: "tournesol", name: "Tournesol", territory: "France", phases: [p("semis", "Semis", 4, 5), p("floraison", "Floraison", 7), p("recolte", "Récolte", 8, 10)] },
  { slug: "pois", name: "Pois d'hiver", territory: "France", phases: [p("semis", "Semis", 11), p("recolte", "Récolte", 7)] },
  { slug: "pois", name: "Pois de printemps", territory: "France", phases: [p("semis", "Semis", 2, 3), p("recolte", "Récolte", 7)] },
  { slug: "feverole", name: "Féverole", territory: "France", phases: [p("semis", "Semis d'hiver", 11), p("semis", "Semis de printemps", 2, 3), p("recolte", "Récolte", 7, 8)] },
  { slug: "soja", name: "Soja", territory: "France", phases: [p("semis", "Semis", 4, 5), p("recolte", "Récolte", 9, 10)] },
  { slug: "betterave", name: "Betterave sucrière", territory: "France", phases: [p("semis", "Semis", 3, 4), p("recolte", "Récolte (campagne sucrière)", 9, 12)] },
  { slug: "pomme-de-terre", name: "Pomme de terre", territory: "France", phases: [p("semis", "Plantation", 3, 5), p("recolte", "Récolte (primeurs à conservation)", 6, 10)] },
  { slug: "lin", name: "Lin fibre de printemps", territory: "France", phases: [p("semis", "Semis", 3, 4), p("recolte", "Arrachage", 7)] },
  { slug: "chanvre", name: "Chanvre", territory: "France", phases: [p("semis", "Semis", 4, 5), p("recolte", "Récolte", 8, 9)] },
  { slug: "luzerne", name: "Luzerne", territory: "France", phases: [p("recolte", "Coupes", 5, 10)] },
  { slug: "prairies", name: "Prairies", territory: "France", phases: [p("recolte", "Fauches", 5, 7)] },
  { slug: "vigne", name: "Vigne", territory: "France", phases: [p("entretien", "Débourrement", 3, 4), p("floraison", "Floraison", 5, 6), p("entretien", "Véraison", 7, 8), p("recolte", "Vendanges", 8, 10)] },
  { slug: "pommier", name: "Pommier", territory: "France", phases: [p("floraison", "Floraison", 4), p("recolte", "Récolte", 8, 11)] },
];

export const PHASE_STYLE: Record<PhaseKind, { label: string; color: string }> = {
  semis: { label: "Semis / plantation", color: "#257de0" },
  floraison: { label: "Floraison / épiaison", color: "#ee7fac" },
  entretien: { label: "Autres stades", color: "#00b894" },
  recolte: { label: "Récolte", color: "#f47230" },
};

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const Deadline = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,80}$/), titre: z.string().min(3).max(200), date, dateFin: date.nullable().optional(),
  territoire: z.string().min(2).max(80), anneeValidite: z.number().int().min(2000).max(2100),
  sourceTitre: z.string().min(3).max(200), sourceUrl: z.string().url().refine((u) => u.startsWith("https://")), verifieLe: date,
});
export type Deadline = z.infer<typeof Deadline>;
export const DEADLINES: Deadline[] = z.object({ echeances: z.array(Deadline) }).parse(raw).echeances;

export interface PersonalEvent { id: string; date: string; title: string; note: string; reminderDays: number | null }

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const ymd = (d: string) => d.replace(/-/g, "");
const nextDay = (d: string) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };

/** Export iCalendar (RFC 5545) des événements personnels, journées entières, rappels facultatifs. */
export function toIcs(events: PersonalEvent[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AgriTerre//Calendrier agricole//FR", "CALSCALE:GREGORIAN"];
  for (const e of events) {
    lines.push("BEGIN:VEVENT", `UID:${e.id}@agriterre`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(e.date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(e.date))}`, `SUMMARY:${esc(e.title)}`);
    if (e.note) lines.push(`DESCRIPTION:${esc(e.note)}`);
    if (e.reminderDays !== null) lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, `TRIGGER:-P${e.reminderDays}D`, "END:VALARM");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
