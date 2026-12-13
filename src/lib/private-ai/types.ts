/** « Mes assistants » : IA personnelles qui répondent uniquement à partir des documents fournis. */
export interface PrivateAssistant {
  id: string;
  name: string;
  description: string;
  /** Consignes de l'utilisateur (ton, public, format). Elles ne peuvent pas lever les règles de sourçage. */
  instructions: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrivateDocument {
  id: string;
  assistantId: string;
  name: string;
  mediaType: string;
  size: number;
  addedAt: string;
  /** Texte extrait, découpé par page (une seule entrée pour les formats sans pages). */
  pages: string[];
}

export interface PrivatePassage {
  id: string;
  docId: string;
  docName: string;
  /** Numéro de page (1 = première) lorsque le format en a. */
  page: number | null;
  text: string;
}

export interface AssistantPack {
  format: "agriterre-assistant";
  version: 1;
  exportedAt: string;
  assistant: PrivateAssistant;
  documents: PrivateDocument[];
}
