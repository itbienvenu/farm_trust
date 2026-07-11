import { CropType, InsurancePackage } from "./types";

const HIGH_RISK_DISTRICTS = [
  "Nyagatare",
  "Kayonza",
  "Kirehe",
  "Gatsibo",
  "Ngoma",
  "Bugesera",
];

const CROP_COVERAGE: Record<
  CropType,
  { type: string; basePremium: number; basePayout: number }[]
> = {
  maize: [
    { type: "drought", basePremium: 12000, basePayout: 200000 },
    { type: "pest", basePremium: 8000, basePayout: 150000 },
  ],
  beans: [
    { type: "drought", basePremium: 10000, basePayout: 180000 },
    { type: "pest", basePremium: 9000, basePayout: 140000 },
  ],
  coffee: [
    { type: "frost", basePremium: 15000, basePayout: 350000 },
    { type: "pest", basePremium: 12000, basePayout: 250000 },
  ],
  cassava: [
    { type: "drought", basePremium: 9000, basePayout: 160000 },
    { type: "pest", basePremium: 7000, basePayout: 120000 },
  ],
  rice: [
    { type: "flood", basePremium: 14000, basePayout: 280000 },
    { type: "drought", basePremium: 11000, basePayout: 220000 },
  ],
};

const COVERAGE_LABELS: Record<string, { en: string; rw: string }> = {
  drought: { en: "Drought Coverage", rw: "Ubwishingizi bw'inda" },
  pest: { en: "Pest & Disease Coverage", rw: "Ubwishingizi bw'udukoko" },
  frost: { en: "Frost Coverage", rw: "Ubwishingizi bw'ibitonde" },
  flood: { en: "Flood Coverage", rw: "Ubwishingizi bw'imvura nyinshi" },
};

export function getCoverageLabel(type: string, lang: "en" | "rw"): string {
  return COVERAGE_LABELS[type]?.[lang] || type;
}

export function getInsurancePackages(
  primaryCrop: CropType,
  district: string
): InsurancePackage[] {
  const isHighRisk = HIGH_RISK_DISTRICTS.includes(district);
  const coverages = CROP_COVERAGE[primaryCrop] || CROP_COVERAGE.maize;

  return coverages.slice(0, 2).map((c, i) => ({
    id: `ins-${primaryCrop}-${c.type}`,
    coverageType: c.type,
    premiumRwf: isHighRisk ? Math.round(c.basePremium * 1.2) : c.basePremium,
    payoutCeilingRwf: c.basePayout,
  }));
}

export function getMockInsuranceReasons(
  primaryCrop: CropType,
  district: string
): { reason_en: string; reason_rw: string }[] {
  const isHighRisk = HIGH_RISK_DISTRICTS.includes(district);
  return [
    {
      reason_en: isHighRisk
        ? `Your ${primaryCrop} in ${district} faces higher drought risk — this package protects your harvest income.`
        : `This drought package matches your ${primaryCrop} planting season and protects against dry spells.`,
      reason_rw: isHighRisk
        ? `${district} ifite indwara y'inda — ubu bwishingizi burinda amafaranga yawe.`
        : `Ubu bwishingizi buhuje n'igihe cyawe cyo gutera ${primaryCrop}.`,
    },
    {
      reason_en: `Pest outbreaks are common for ${primaryCrop} farmers — this coverage helps you recover lost yield.`,
      reason_rw: `Ududukoko bikunze kugera ku ${primaryCrop} — ubu bwishingizi bufasha kwisubiza.`,
    },
  ];
}
