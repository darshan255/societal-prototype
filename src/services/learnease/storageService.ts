import { seedState } from "@/data/learnease";
import type { LearnerState } from "@/types/learnease";

const STORAGE_KEY = "learnease-demo-v1";

export const storageService = {
  load(): LearnerState {
    if (typeof window === "undefined") return seedState;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? { ...seedState, ...JSON.parse(saved) } : seedState;
    } catch (error) {
      console.error("Could not load LearnEase demo data.", error);
      return seedState;
    }
  },
  save(state: LearnerState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save LearnEase demo data.", error);
    }
  },
  reset() {
    window.localStorage.removeItem(STORAGE_KEY);
    return seedState;
  },
};
