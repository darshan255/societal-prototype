import type { AdaptationEvent, LearningMode } from "@/types/learnease";

export type AdaptationInput = {
  wrongInARow: number;
  simplifyClicks: number;
  idleSeconds: number;
  fastAndCorrect: boolean;
  preferredMode: LearningMode;
};

// These clear, explainable rules stand in for future research-backed personalization.
export function adaptLesson(input: AdaptationInput): AdaptationEvent | null {
  if (input.wrongInARow >= 2) {
    return { message: `Two tricky answers in a row. We simplified the lesson and switched to your ${input.preferredMode} mode.`, time: Date.now() };
  }
  if (input.simplifyClicks >= 3) {
    return { message: "You have asked for a simpler version a few times. We will use shorter text by default.", time: Date.now() };
  }
  if (input.idleSeconds >= 60) {
    return { message: "A pause can help. We suggested audio so you can listen instead of reading.", time: Date.now() };
  }
  if (input.fastAndCorrect) {
    return { message: "You answered quickly and correctly. The next step will offer a little more challenge.", time: Date.now() };
  }
  return null;
}
