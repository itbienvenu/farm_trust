"use client";

import { calculateProfileCompleteness } from "@/lib/profile";
import { FarmProfile } from "@/lib/types";
import { useLanguage } from "@/lib/i18n-context";

export function ProfileCompletenessBar({ profile }: { profile: FarmProfile | null }) {
  const { t } = useLanguage();
  const percent = calculateProfileCompleteness(profile);

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-medium text-forest">{t("home.profileComplete")}</span>
        <span className="font-semibold text-forest">{percent}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-cream-dark">
        <div
          className="h-full rounded-full bg-forest transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
