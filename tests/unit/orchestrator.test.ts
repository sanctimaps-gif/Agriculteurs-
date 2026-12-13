import { describe, expect, it } from "vitest";
import { orchestratorInstructions, routeQuestion } from "@/lib/ai/orchestrator";
import { conversationToMarkdown } from "@/components/ai/SectionAssistant";

describe("AgriTerre Assistant — orchestrateur", () => {
  it("identifie plusieurs domaines pour une question transversale", () => {
    const r = routeQuestion("Comment la sécheresse influence-t-elle la production de blé en France et quelles solutions existent pour l'eau et les sols ?");
    expect(r.length).toBeGreaterThan(1);
    expect(new Set(r.map((x) => x.personaId)).size).toBe(r.length);
    expect(r.some((x) => ["eau", "sols", "meteo", "cultures"].includes(x.sectionId))).toBe(true);
  });
  it("oriente une question bio vers AgriBio", () => {
    expect(routeQuestion("agriculture biologique certification conversion bio").map((x) => x.sectionId)).toContain("bio");
  });
  it("ne renvoie rien pour une question vide", () => {
    expect(routeQuestion("")).toEqual([]);
  });
  it("les consignes imposent de distinguer les natures d'information et le mode choisi", () => {
    const t = orchestratorInstructions(routeQuestion("prix du blé"), "pedagogique");
    expect(t).toMatch(/sans inventer de consensus/);
    expect(t).toMatch(/hypothèses/);
    expect(t).toMatch(/Réponse pédagogique/);
  });
  it("exporte une conversation en Markdown avec ses références", () => {
    const md = conversationToMarkdown({ title: "Test", updatedAt: 0, messages: [{ role: "user", content: "Q ?" }, { role: "assistant", content: "R.", citations: [{ title: "Source", url: "https://x" }] }] });
    expect(md).toContain("## Question");
    expect(md).toContain("- Source — https://x");
  });
});
