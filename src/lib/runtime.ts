/**
 * Mode « démonstration statique » (GitHub Pages) : pas de serveur, donc pas
 * d'API IA ni de base de données. Les assistants répondent alors uniquement
 * par la recherche documentaire locale, et le signalent.
 */
export const STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (path: string) => (path.startsWith("/") ? `${BASE_PATH}${path}` : path);
