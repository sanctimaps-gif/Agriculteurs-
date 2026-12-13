import { describe, expect, it } from "vitest";
import { computeAlerts, DEFAULT_THRESHOLDS, forecastAlertUrl } from "@/lib/alerts/weather-alerts";

describe("alertes météo calculées", () => {
  it("déclenche selon les seuils, ignore les valeurs absentes", () => {
    const a = computeAlerts({
      time: ["2026-01-01", "2026-01-02", "2026-01-03"],
      temperature_2m_min: [-2, 3, null],
      temperature_2m_max: [5, 33, null],
      precipitation_sum: [0, 25, null],
      wind_gusts_10m_max: [10, 80, null],
    }, DEFAULT_THRESHOLDS);
    expect(a.map((x) => `${x.date}:${x.kind}`)).toEqual(["2026-01-01:gel", "2026-01-02:chaleur", "2026-01-02:pluie", "2026-01-02:vent"]);
  });
  it("construit l'URL Open-Meteo", () => {
    expect(forecastAlertUrl(45.1, 2.2)).toContain("latitude=45.1&longitude=2.2");
  });
});
