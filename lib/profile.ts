import { FarmProfile } from "./types";

export function calculateProfileCompleteness(profile: FarmProfile | null): number {
  if (!profile) return 0;

  let score = 0;
  if (profile.fullName.trim()) score += 20;
  if (profile.phone.trim()) score += 20;
  if (profile.district) score += 20;
  if (profile.farmSizeHa > 0) score += 20;
  if (profile.primaryCrops.length > 0) score += 15;
  if (profile.nationalId?.trim()) score += 5;

  return Math.min(100, score);
}
