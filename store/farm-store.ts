"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  FarmProfile,
  Crop,
  Harvest,
  Sale,
  Expense,
  SubscriptionTier,
  CreditExplanation,
  ChatMessage,
  PendingOperation,
} from "@/lib/types";
import { generateSeedData } from "@/lib/seed-data";
import { CURRENT_SEASON } from "@/lib/constants";

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}`;
}

interface FarmStore {
  profile: FarmProfile | null;
  crops: Crop[];
  harvests: Harvest[];
  sales: Sale[];
  expenses: Expense[];
  subscriptionTier: SubscriptionTier;
  advisorQuestionsThisMonth: number;
  advisorMonthKey: string;
  chatMessages: ChatMessage[];
  creditExplanation: CreditExplanation | null;
  lastUpdated: string;
  pendingOperations: PendingOperation[];
  onboardingComplete: boolean;

  createProfile: (data: Omit<FarmProfile, "id" | "createdAt">) => void;
  addCrop: (data: Omit<Crop, "id" | "syncStatus">) => void;
  addHarvest: (data: Omit<Harvest, "id" | "syncStatus">) => void;
  addSale: (data: Omit<Sale, "id" | "syncStatus">) => void;
  addExpense: (data: Omit<Expense, "id" | "syncStatus">) => void;
  setSubscriptionTier: (tier: SubscriptionTier) => void;
  setCreditExplanation: (explanation: CreditExplanation) => void;
  addChatMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  incrementAdvisorQuestions: () => void;
  canAskAdvisor: () => boolean;
  flushPendingSync: () => void;
  resetStore: () => void;
}

const initialState = {
  profile: null as FarmProfile | null,
  crops: [] as Crop[],
  harvests: [] as Harvest[],
  sales: [] as Sale[],
  expenses: [] as Expense[],
  subscriptionTier: "basic" as SubscriptionTier,
  advisorQuestionsThisMonth: 0,
  advisorMonthKey: getMonthKey(),
  chatMessages: [] as ChatMessage[],
  creditExplanation: null as CreditExplanation | null,
  lastUpdated: new Date().toISOString(),
  pendingOperations: [] as PendingOperation[],
  onboardingComplete: false,
};

export const useFarmStore = create<FarmStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      createProfile: (data) => {
        const profile: FarmProfile = {
          ...data,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        const seed = generateSeedData(profile);
        set({
          profile,
          crops: seed.crops,
          harvests: seed.harvests,
          sales: seed.sales,
          expenses: seed.expenses,
          onboardingComplete: true,
          lastUpdated: new Date().toISOString(),
        });
      },

      addCrop: (data) => {
        const crop: Crop = {
          ...data,
          id: generateId(),
          syncStatus: typeof navigator !== "undefined" && !navigator.onLine ? "pending" : "synced",
        };
        const isOffline = crop.syncStatus === "pending";
        set((state) => ({
          crops: [...state.crops, crop],
          lastUpdated: new Date().toISOString(),
          pendingOperations: isOffline
            ? [
                ...state.pendingOperations,
                {
                  id: generateId(),
                  type: "crop",
                  action: "create",
                  data: crop,
                  createdAt: new Date().toISOString(),
                },
              ]
            : state.pendingOperations,
        }));
      },

      addHarvest: (data) => {
        const harvest: Harvest = {
          ...data,
          id: generateId(),
          syncStatus: typeof navigator !== "undefined" && !navigator.onLine ? "pending" : "synced",
        };
        const isOffline = harvest.syncStatus === "pending";
        set((state) => ({
          harvests: [...state.harvests, harvest],
          lastUpdated: new Date().toISOString(),
          pendingOperations: isOffline
            ? [
                ...state.pendingOperations,
                {
                  id: generateId(),
                  type: "harvest",
                  action: "create",
                  data: harvest,
                  createdAt: new Date().toISOString(),
                },
              ]
            : state.pendingOperations,
        }));
      },

      addSale: (data) => {
        const sale: Sale = {
          ...data,
          id: generateId(),
          syncStatus: typeof navigator !== "undefined" && !navigator.onLine ? "pending" : "synced",
        };
        const isOffline = sale.syncStatus === "pending";
        set((state) => ({
          sales: [...state.sales, sale],
          lastUpdated: new Date().toISOString(),
          pendingOperations: isOffline
            ? [
                ...state.pendingOperations,
                {
                  id: generateId(),
                  type: "sale",
                  action: "create",
                  data: sale,
                  createdAt: new Date().toISOString(),
                },
              ]
            : state.pendingOperations,
        }));
      },

      addExpense: (data) => {
        const expense: Expense = {
          ...data,
          id: generateId(),
          syncStatus: typeof navigator !== "undefined" && !navigator.onLine ? "pending" : "synced",
        };
        const isOffline = expense.syncStatus === "pending";
        set((state) => ({
          expenses: [...state.expenses, expense],
          lastUpdated: new Date().toISOString(),
          pendingOperations: isOffline
            ? [
                ...state.pendingOperations,
                {
                  id: generateId(),
                  type: "expense",
                  action: "create",
                  data: expense,
                  createdAt: new Date().toISOString(),
                },
              ]
            : state.pendingOperations,
        }));
      },

      setSubscriptionTier: (tier) => set({ subscriptionTier: tier }),

      setCreditExplanation: (explanation) => set({ creditExplanation: explanation }),

      addChatMessage: (message) => {
        const msg: ChatMessage = {
          ...message,
          id: generateId(),
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ chatMessages: [...state.chatMessages, msg] }));
      },

      incrementAdvisorQuestions: () => {
        const monthKey = getMonthKey();
        set((state) => {
          const count =
            state.advisorMonthKey === monthKey
              ? state.advisorQuestionsThisMonth + 1
              : 1;
          return {
            advisorQuestionsThisMonth: count,
            advisorMonthKey: monthKey,
          };
        });
      },

      canAskAdvisor: () => {
        const state = get();
        if (state.subscriptionTier === "farmer_pro" || state.subscriptionTier === "enterprise") {
          return true;
        }
        const monthKey = getMonthKey();
        const count =
          state.advisorMonthKey === monthKey ? state.advisorQuestionsThisMonth : 0;
        return count < 3;
      },

      flushPendingSync: () => {
        set((state) => ({
          crops: state.crops.map((c) => ({ ...c, syncStatus: "synced" as const })),
          harvests: state.harvests.map((h) => ({ ...h, syncStatus: "synced" as const })),
          sales: state.sales.map((s) => ({ ...s, syncStatus: "synced" as const })),
          expenses: state.expenses.map((e) => ({ ...e, syncStatus: "synced" as const })),
          pendingOperations: [],
          lastUpdated: new Date().toISOString(),
        }));
      },

      resetStore: () => set({ ...initialState, advisorMonthKey: getMonthKey() }),
    }),
    {
      name: "farm-trust-storage",
    }
  )
);

export function getCurrentSeasonRecords<T extends { season: string }>(items: T[]): T[] {
  return items.filter((item) => item.season === CURRENT_SEASON);
}
