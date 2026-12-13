/** Passage citable d'un document fourni par le propriétaire du site (connaissances/). */
export interface PrivatePassage {
  id: string;
  docId: string;
  docName: string;
  /** Numéro de page (1 = première) lorsque le format en a. */
  page: number | null;
  text: string;
}
