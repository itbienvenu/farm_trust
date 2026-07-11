import { CropType } from "./types";

export const RWANDA_DISTRICTS = [
  "Bugesera",
  "Burera",
  "Gakenke",
  "Gasabo",
  "Gatsibo",
  "Kamonyi",
  "Karongi",
  "Kayonza",
  "Kicukiro",
  "Kirehe",
  "Muhanga",
  "Musanze",
  "Ngoma",
  "Ngororero",
  "Nyabihu",
  "Nyagatare",
  "Nyamagabe",
  "Nyamasheke",
  "Nyanza",
  "Nyarugenge",
  "Nyaruguru",
  "Rubavu",
  "Ruhango",
  "Rulindo",
  "Rusizi",
  "Rutsiro",
  "Rwamagana",
] as const;

export const CROP_OPTIONS: { type: CropType; emoji: string }[] = [
  { type: "maize", emoji: "🌽" },
  { type: "beans", emoji: "🫘" },
  { type: "coffee", emoji: "☕" },
  { type: "cassava", emoji: "🥔" },
  { type: "rice", emoji: "🍚" },
];

export const CURRENT_SEASON = "Season B 2025";

export const SEASONS = ["Season A 2024", "Season B 2024", "Season A 2025", "Season B 2025"];

export const EXPENSE_CATEGORIES = [
  "seeds",
  "fertilizer",
  "labor",
  "equipment",
  "transport",
] as const;

export const BUYER_TYPES = ["middleman", "direct", "cooperative"] as const;

export const CROP_LABELS: Record<CropType, { en: string; rw: string }> = {
  maize: { en: "Maize", rw: "Ibigori" },
  beans: { en: "Beans", rw: "Ibirayi" },
  coffee: { en: "Coffee", rw: "Ikawa" },
  cassava: { en: "Cassava", rw: "Imyumbati" },
  rice: { en: "Rice", rw: "Umuceri" },
};
