import { describe, expect, it } from "vitest";
import { ALL_CROPS } from "@/content/encyclopedie/cultures";
import { CROP_CALENDARS, DEADLINES, toIcs } from "@/lib/calendar/calendar";

describe("calendrier agricole", () => {
  it("chaque calendrier renvoie à une fiche culture qui a un champ calendrier", () => {
    for (const c of CROP_CALENDARS) {
      const crop = ALL_CROPS.find((x) => x.slug === c.slug);
      expect(crop, c.slug).toBeDefined();
      expect(crop!.fields.calendrier).toBeTruthy();
      for (const p of c.phases) expect(p.months.every((m) => m >= 1 && m <= 12)).toBe(true);
    }
  });
  it("les périodes transcrites correspondent au texte de la fiche (contrôle sur deux cultures)", () => {
    const ble = ALL_CROPS.find((x) => x.slug === "ble-tendre")!.fields.calendrier as string;
    expect(ble).toMatch(/octobre à novembre/);
    expect(CROP_CALENDARS.find((c) => c.slug === "ble-tendre")!.phases[0].months).toEqual([10, 11]);
    const bet = ALL_CROPS.find((x) => x.slug === "betterave")!.fields.calendrier as string;
    expect(bet).toMatch(/septembre à décembre/);
    expect(CROP_CALENDARS.find((c) => c.slug === "betterave")!.phases[1].months).toEqual([9, 10, 11, 12]);
  });
  it("aucune échéance officielle sans source (fichier versionné valide)", () => {
    for (const d of DEADLINES) expect(d.sourceUrl.startsWith("https://")).toBe(true);
  });
  it("produit un fichier iCalendar valide", () => {
    const ics = toIcs([{ id: "a1", date: "2027-03-31", title: "Semis, orge", note: "ligne 1\nligne 2", reminderDays: 2 }], new Date("2026-12-13T10:00:00Z"));
    expect(ics).toContain("DTSTART;VALUE=DATE:20270331");
    expect(ics).toContain("DTEND;VALUE=DATE:20270401");
    expect(ics).toContain("SUMMARY:Semis\\, orge");
    expect(ics).toContain("DESCRIPTION:ligne 1\\nligne 2");
    expect(ics).toContain("TRIGGER:-P2D");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
});
