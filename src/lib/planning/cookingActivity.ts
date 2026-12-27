/**
 * Activité cuisine (logique pure) : chiffres du profil, tirés du journal des plats
 * réellement cuisinés.
 *
 * @module planning/cookingActivity
 */

/** Journal par jour (clé `YYYY-MM-DD` → entrées) : seul le nombre d'entrées compte ici. */
export type DailyLog = Record<string, readonly unknown[]>;

/** Chiffres d'activité affichés sur le profil. */
export interface CookingStats {
  total: number;
  activeDays: number;
  /** Plats des 7 derniers jours, jour de fin compris. */
  thisWeek: number;
  /** Jours actifs consécutifs jusqu'au jour de fin. */
  streak: number;
}

const dayKey = (last: Date, daysAgo: number): string => {
  const day = new Date(last);
  day.setDate(day.getDate() - daysAgo);
  return day.toISOString().slice(0, 10);
};

/**
 * Résume le journal de cuisine sur une fenêtre glissante.
 *
 * @param cookLog - Journal indexé par jour.
 * @param options - Options de fenêtre.
 * @param options.weeks - Durée de la fenêtre en semaines (défaut 26).
 * @param options.end - Dernier jour de la fenêtre (défaut : aujourd'hui).
 * @returns Plats cuisinés, jours actifs, 7 derniers jours et série en cours.
 */
export function cookingStats(cookLog: DailyLog = {}, { weeks = 26, end }: { weeks?: number; end?: Date | string } = {}): CookingStats {
  const last = end ? new Date(end) : new Date();
  last.setHours(12, 0, 0, 0); // midi : évite les bascules de date via toISOString
  const countOn = (daysAgo: number): number => {
    const entries = cookLog[dayKey(last, daysAgo)];
    return Array.isArray(entries) ? entries.length : 0;
  };
  const counts = Array.from({ length: weeks * 7 }, (_, daysAgo) => countOn(daysAgo));
  const firstIdle = counts.indexOf(0);
  const sum = (list: number[]): number => list.reduce((acc, count) => acc + count, 0);
  return {
    total: sum(counts),
    activeDays: counts.filter(count => count > 0).length,
    thisWeek: sum(counts.slice(0, 7)),
    streak: firstIdle === -1 ? counts.length : firstIdle,
  };
}
