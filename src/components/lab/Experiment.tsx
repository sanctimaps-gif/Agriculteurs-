"use client";

import { AnimalLab } from "./AnimalLab";
import { EcoLab } from "./EcoLab";
import { GddLab } from "./GddLab";
import { SoilLab } from "./SoilLab";
import { WaterLab } from "./WaterLab";

const MAP: Record<string, () => React.JSX.Element> = {
  "texture-du-sol": SoilLab,
  "degres-jours": GddLab,
  "bilan-hydrique": WaterLab,
  "proies-predateurs": EcoLab,
  "digestion-animale": AnimalLab,
};

export function Experiment({ slug }: { slug: string }) {
  const C = MAP[slug];
  return C ? <C /> : null;
}
