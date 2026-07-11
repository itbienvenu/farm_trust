"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import { AppHeader } from "@/components/AppHeader";
import {
  CROP_OPTIONS,
  CURRENT_SEASON,
  SEASONS,
  EXPENSE_CATEGORIES,
  BUYER_TYPES,
  CROP_LABELS,
} from "@/lib/constants";
import { CropType, BuyerType, ExpenseCategory } from "@/lib/types";
import { Plus, Sprout, Wheat, ShoppingCart, Wallet } from "lucide-react";
import { getCurrentSeasonRecords } from "@/store/farm-store";

type FarmTab = "crops" | "harvests" | "sales" | "expenses";

export default function FarmPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const profile = useFarmStore((s) => s.profile);
  const crops = useFarmStore((s) => s.crops);
  const harvests = useFarmStore((s) => s.harvests);
  const sales = useFarmStore((s) => s.sales);
  const expenses = useFarmStore((s) => s.expenses);
  const addCrop = useFarmStore((s) => s.addCrop);
  const addHarvest = useFarmStore((s) => s.addHarvest);
  const addSale = useFarmStore((s) => s.addSale);
  const addExpense = useFarmStore((s) => s.addExpense);

  const [activeTab, setActiveTab] = useState<FarmTab>("crops");
  const [showForm, setShowForm] = useState(false);

  if (!profile) {
    router.replace("/onboarding");
    return null;
  }

  const seasonCrops = getCurrentSeasonRecords(crops);
  const seasonHarvests = getCurrentSeasonRecords(harvests);
  const seasonSales = getCurrentSeasonRecords(sales);
  const seasonExpenses = getCurrentSeasonRecords(expenses);

  const totalYield = seasonHarvests.reduce((s, h) => s + h.quantityKg, 0);
  const totalRevenue = seasonSales.reduce(
    (s, sale) => s + sale.quantityKg * sale.pricePerKg,
    0
  );
  const totalExpenses = seasonExpenses.reduce((s, e) => s + e.amount, 0);

  const tabs: { id: FarmTab; label: string; icon: typeof Sprout }[] = [
    { id: "crops", label: t("farm.crops"), icon: Sprout },
    { id: "harvests", label: t("farm.harvests"), icon: Wheat },
    { id: "sales", label: t("farm.sales"), icon: ShoppingCart },
    { id: "expenses", label: t("farm.expenses"), icon: Wallet },
  ];

  const summaryMap = {
    crops: { label: t("farm.activeCrops"), value: seasonCrops.length.toString() },
    harvests: { label: t("farm.totalYield"), value: `${totalYield.toLocaleString()} kg` },
    sales: { label: t("farm.totalRevenue"), value: `${totalRevenue.toLocaleString()} RWF` },
    expenses: { label: t("farm.totalExpenses"), value: `${totalExpenses.toLocaleString()} RWF` },
  };

  return (
    <div>
      <AppHeader title={t("farm.title")} />
      <div className="px-4 py-4">
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-sm">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setActiveTab(id);
                setShowForm(false);
              }}
              className={`flex min-h-touch flex-1 items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === id ? "bg-forest text-white" : "text-forest/60"
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        <div className="mb-4 rounded-2xl bg-forest p-5 text-white">
          <p className="text-sm opacity-80">{summaryMap[activeTab].label}</p>
          <p className="text-3xl font-bold">{summaryMap[activeTab].value}</p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-4 flex min-h-touch w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-forest/30 py-3 font-medium text-forest"
        >
          <Plus size={18} />
          {activeTab === "crops" && t("farm.addCrop")}
          {activeTab === "harvests" && t("farm.addHarvest")}
          {activeTab === "sales" && t("farm.addSale")}
          {activeTab === "expenses" && t("farm.addExpense")}
        </button>

        {showForm && (
          <FarmForm
            type={activeTab}
            crops={crops}
            onClose={() => setShowForm(false)}
            onAddCrop={addCrop}
            onAddHarvest={addHarvest}
            onAddSale={addSale}
            onAddExpense={addExpense}
          />
        )}

        <div className="space-y-3">
          {activeTab === "crops" &&
            seasonCrops.map((crop) => (
              <RecordCard
                key={crop.id}
                title={CROP_LABELS[crop.type][language]}
                subtitle={`${crop.plotSizeHa} ha · ${crop.plantingDate}`}
                isSample={crop.isSample}
              />
            ))}
          {activeTab === "harvests" &&
            seasonHarvests.map((h) => {
              const yieldPerHa = h.plotSizeHa > 0 ? (h.quantityKg / h.plotSizeHa).toFixed(0) : "0";
              return (
                <RecordCard
                  key={h.id}
                  title={`${CROP_LABELS[h.cropType][language]} — ${h.quantityKg} kg`}
                  subtitle={`${t("farm.yieldPerHa")}: ${yieldPerHa} kg/ha · ${h.date}`}
                  isSample={h.isSample}
                />
              );
            })}
          {activeTab === "sales" &&
            seasonSales.map((sale) => (
              <RecordCard
                key={sale.id}
                title={`${CROP_LABELS[sale.cropType][language]} — ${(sale.quantityKg * sale.pricePerKg).toLocaleString()} RWF`}
                subtitle={`${t(`farm.${sale.buyerType}`)} · ${sale.date}`}
                isSample={sale.isSample}
              />
            ))}
          {activeTab === "expenses" &&
            seasonExpenses.map((exp) => (
              <RecordCard
                key={exp.id}
                title={`${t(`farm.${exp.category}`)} — ${exp.amount.toLocaleString()} RWF`}
                subtitle={`${CROP_LABELS[exp.cropType][language]} · ${exp.date}`}
                isSample={exp.isSample}
              />
            ))}
        </div>
      </div>
    </div>
  );
}

function RecordCard({
  title,
  subtitle,
  isSample,
}: {
  title: string;
  subtitle: string;
  isSample?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <div className="rounded-xl border border-forest/10 bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-medium text-forest">{title}</p>
          <p className="text-sm text-forest/60">{subtitle}</p>
        </div>
        {isSample && (
          <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-medium text-gold-dark">
            {t("app.sampleData")}
          </span>
        )}
      </div>
    </div>
  );
}

function FarmForm({
  type,
  crops,
  onClose,
  onAddCrop,
  onAddHarvest,
  onAddSale,
  onAddExpense,
}: {
  type: FarmTab;
  crops: { id: string; type: CropType; plotSizeHa: number }[];
  onClose: () => void;
  onAddCrop: (data: { type: CropType; plotSizeHa: number; plantingDate: string; season: string }) => void;
  onAddHarvest: (data: { cropId: string; cropType: CropType; quantityKg: number; date: string; season: string; plotSizeHa: number }) => void;
  onAddSale: (data: { cropType: CropType; quantityKg: number; pricePerKg: number; buyerType: BuyerType; date: string; season: string }) => void;
  onAddExpense: (data: { cropType: CropType; category: ExpenseCategory; amount: number; date: string; season: string }) => void;
}) {
  const { t } = useLanguage();
  const [cropType, setCropType] = useState<CropType>("maize");
  const [plotSizeHa, setPlotSizeHa] = useState("");
  const [plantingDate, setPlantingDate] = useState("");
  const [quantityKg, setQuantityKg] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [pricePerKg, setPricePerKg] = useState("");
  const [buyerType, setBuyerType] = useState<BuyerType>("middleman");
  const [category, setCategory] = useState<ExpenseCategory>("seeds");
  const [amount, setAmount] = useState("");
  const [selectedCropId, setSelectedCropId] = useState(crops[0]?.id || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (type === "crops") {
      onAddCrop({
        type: cropType,
        plotSizeHa: parseFloat(plotSizeHa),
        plantingDate,
        season: CURRENT_SEASON,
      });
    } else if (type === "harvests") {
      const crop = crops.find((c) => c.id === selectedCropId);
      onAddHarvest({
        cropId: selectedCropId,
        cropType: crop?.type || cropType,
        quantityKg: parseFloat(quantityKg),
        date,
        season: CURRENT_SEASON,
        plotSizeHa: crop?.plotSizeHa || 1,
      });
    } else if (type === "sales") {
      onAddSale({
        cropType,
        quantityKg: parseFloat(quantityKg),
        pricePerKg: parseFloat(pricePerKg),
        buyerType,
        date,
        season: CURRENT_SEASON,
      });
    } else {
      onAddExpense({
        cropType,
        category,
        amount: parseFloat(amount),
        date,
        season: CURRENT_SEASON,
      });
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 space-y-3 rounded-xl border border-forest/20 bg-white p-4">
      {(type === "crops" || type === "sales" || type === "expenses") && (
        <div>
          <label className="text-sm font-medium">{t("farm.crop")}</label>
          <select
            value={cropType}
            onChange={(e) => setCropType(e.target.value as CropType)}
            className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2"
          >
            {CROP_OPTIONS.map(({ type: ct }) => (
              <option key={ct} value={ct}>{ct}</option>
            ))}
          </select>
        </div>
      )}

      {type === "crops" && (
        <>
          <div>
            <label className="text-sm font-medium">{t("farm.plotSize")}</label>
            <input type="number" step="0.1" value={plotSizeHa} onChange={(e) => setPlotSizeHa(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2" required />
          </div>
          <div>
            <label className="text-sm font-medium">{t("farm.plantingDate")}</label>
            <input type="date" value={plantingDate} onChange={(e) => setPlantingDate(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2" required />
          </div>
        </>
      )}

      {type === "harvests" && (
        <>
          <div>
            <label className="text-sm font-medium">{t("farm.crop")}</label>
            <select value={selectedCropId} onChange={(e) => setSelectedCropId(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2">
              {crops.map((c) => (
                <option key={c.id} value={c.id}>{c.type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">{t("farm.quantity")}</label>
            <input type="number" value={quantityKg} onChange={(e) => setQuantityKg(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2" required />
          </div>
        </>
      )}

      {type === "sales" && (
        <>
          <div>
            <label className="text-sm font-medium">{t("farm.quantity")}</label>
            <input type="number" value={quantityKg} onChange={(e) => setQuantityKg(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2" required />
          </div>
          <div>
            <label className="text-sm font-medium">{t("farm.pricePerKg")}</label>
            <input type="number" value={pricePerKg} onChange={(e) => setPricePerKg(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2" required />
          </div>
          <div>
            <label className="text-sm font-medium">{t("farm.buyerType")}</label>
            <select value={buyerType} onChange={(e) => setBuyerType(e.target.value as BuyerType)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2">
              {BUYER_TYPES.map((bt) => (
                <option key={bt} value={bt}>{t(`farm.${bt}`)}</option>
              ))}
            </select>
          </div>
        </>
      )}

      {type === "expenses" && (
        <>
          <div>
            <label className="text-sm font-medium">{t("farm.category")}</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2">
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{t(`farm.${cat}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">{t("farm.amount")}</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2" required />
          </div>
        </>
      )}

      {(type === "harvests" || type === "sales" || type === "expenses") && (
        <div>
          <label className="text-sm font-medium">{t("farm.date")}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-touch mt-1 w-full rounded-lg border px-3 py-2" required />
        </div>
      )}

      <div className="flex gap-2">
        <button type="button" onClick={onClose} className="min-h-touch flex-1 rounded-lg border py-2">{t("app.cancel")}</button>
        <button type="submit" className="min-h-touch flex-1 rounded-lg bg-forest py-2 text-white">{t("app.save")}</button>
      </div>
    </form>
  );
}
