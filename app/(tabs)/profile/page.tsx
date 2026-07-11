"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import { AppHeader } from "@/components/AppHeader";
import { CROP_LABELS } from "@/lib/constants";
import { SubscriptionTier } from "@/lib/types";
import { Building2, Check } from "lucide-react";

const TIERS: { id: SubscriptionTier; nameKey: string; descKey: string }[] = [
  { id: "basic", nameKey: "profile.basic", descKey: "profile.basicDesc" },
  { id: "farmer_pro", nameKey: "profile.farmerPro", descKey: "profile.farmerProDesc" },
  { id: "enterprise", nameKey: "profile.enterprise", descKey: "profile.enterpriseDesc" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const profile = useFarmStore((s) => s.profile);
  const subscriptionTier = useFarmStore((s) => s.subscriptionTier);
  const setSubscriptionTier = useFarmStore((s) => s.setSubscriptionTier);
  const resetStore = useFarmStore((s) => s.resetStore);

  if (!profile) {
    router.replace("/onboarding");
    return null;
  }

  return (
    <div>
      <AppHeader title={t("profile.title")} />
      <div className="space-y-5 px-4 py-4">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-forest">{t("profile.farmInfo")}</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-forest/60">{t("profile.name")}</dt>
              <dd className="font-medium">{profile.fullName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-forest/60">{t("profile.phone")}</dt>
              <dd className="font-medium">{profile.phone}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-forest/60">{t("profile.district")}</dt>
              <dd className="font-medium">{profile.district}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-forest/60">{t("profile.farmSize")}</dt>
              <dd className="font-medium">{profile.farmSizeHa} ha</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-forest/60">{t("profile.crops")}</dt>
              <dd className="font-medium">
                {profile.primaryCrops
                  .map((c) => CROP_LABELS[c][language])
                  .join(", ")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-forest">{t("profile.subscription")}</h3>
          <div className="space-y-3">
            {TIERS.map(({ id, nameKey, descKey }) => (
              <button
                key={id}
                onClick={() => setSubscriptionTier(id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  subscriptionTier === id
                    ? "border-forest bg-forest/5"
                    : "border-forest/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-forest">{t(nameKey)}</span>
                  {subscriptionTier === id && (
                    <Check size={18} className="text-forest" />
                  )}
                </div>
                <p className="mt-1 text-sm text-forest/60">{t(descKey)}</p>
              </button>
            ))}
          </div>
        </div>

        <Link
          href="/enterprise"
          className="flex min-h-touch items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 font-medium text-white"
        >
          <Building2 size={20} />
          {t("profile.demoLogin")}
        </Link>

        <button
          onClick={() => {
            resetStore();
            router.push("/onboarding");
          }}
          className="w-full text-center text-sm text-forest/50 underline"
        >
          Reset demo data
        </button>
      </div>
    </div>
  );
}
