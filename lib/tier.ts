export const TIER = ["Novice", "Practitioner", "Specialist", "Master"] as const;
export type Tier = (typeof TIER)[number];

export function tierBerikutnya(tier: Tier): Tier | null {
  return TIER[TIER.indexOf(tier) + 1] ?? null;
}
