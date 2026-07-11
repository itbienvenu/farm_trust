"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import { RWANDA_DISTRICTS, CROP_OPTIONS } from "@/lib/constants";
import { CropType } from "@/lib/types";
import { LanguageToggle } from "@/components/LanguageToggle";

export default function OnboardingPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const createProfile = useFarmStore((s) => s.createProfile);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [farmSizeHa, setFarmSizeHa] = useState("");
  const [primaryCrops, setPrimaryCrops] = useState<CropType[]>([]);

  const toggleCrop = (crop: CropType) => {
    setPrimaryCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !district || !farmSizeHa || primaryCrops.length === 0) return;

    createProfile({
      fullName,
      phone,
      district,
      nationalId: nationalId || undefined,
      farmSizeHa: parseFloat(farmSizeHa),
      primaryCrops,
    });

    router.push("/home");
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="mb-6 flex justify-end">
        <LanguageToggle />
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-forest">{t("onboarding.title")}</h1>
        <p className="mt-2 text-forest/70">{t("onboarding.subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-forest">
            {t("onboarding.fullName")}
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="min-h-touch w-full rounded-xl border border-forest/20 bg-white px-4 py-3"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-forest">
            {t("onboarding.phone")}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="min-h-touch w-full rounded-xl border border-forest/20 bg-white px-4 py-3"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-forest">
            {t("onboarding.district")}
          </label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="min-h-touch w-full rounded-xl border border-forest/20 bg-white px-4 py-3"
            required
          >
            <option value="">{t("onboarding.selectDistrict")}</option>
            {RWANDA_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-forest">
            {t("onboarding.nationalId")}
          </label>
          <input
            type="text"
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value)}
            className="min-h-touch w-full rounded-xl border border-forest/20 bg-white px-4 py-3"
          />
          <p className="mt-1 text-xs text-forest/50">{t("onboarding.nationalIdHint")}</p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-forest">
            {t("onboarding.farmSize")}
          </label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            value={farmSizeHa}
            onChange={(e) => setFarmSizeHa(e.target.value)}
            className="min-h-touch w-full rounded-xl border border-forest/20 bg-white px-4 py-3"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-forest">
            {t("onboarding.primaryCrops")}
          </label>
          <div className="flex flex-wrap gap-2">
            {CROP_OPTIONS.map(({ type, emoji }) => (
              <button
                key={type}
                type="button"
                onClick={() => toggleCrop(type)}
                className={`flex min-h-touch items-center gap-2 rounded-xl border px-4 py-2 transition-colors ${
                  primaryCrops.includes(type)
                    ? "border-forest bg-forest text-white"
                    : "border-forest/20 bg-white text-forest"
                }`}
              >
                <span className="text-xl">{emoji}</span>
                <span className="capitalize">{type}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="min-h-touch w-full rounded-xl bg-forest py-4 font-semibold text-white hover:bg-forest-light"
        >
          {t("onboarding.submit")}
        </button>
      </form>
    </div>
  );
}
