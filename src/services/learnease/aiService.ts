export type TutorMode = "simplify" | "analogy" | "chat" | "breakdown" | "writing";

export interface AiService {
  respond(mode: TutorMode, text: string): Promise<string>;
}

const mockReplies: Record<TutorMode, string> = {
  simplify: "Here is the same idea in a simpler way: " + "",
  analogy: "Imagine this idea as a set of building blocks. Each small part helps make the whole.",
  chat: "Let's take it one step at a time. Which part would you like to look at first?",
  breakdown: "Start with one small step. Then take a short pause before moving to the next part.",
  writing: "Try reading the word slowly, one sound at a time. You are making a thoughtful start.",
};

class MockAiService implements AiService {
  async respond(mode: TutorMode, text: string) {
    if (mode === "simplify") return `In simple words: ${text.split(".")[0]}.`;
    if (mode === "breakdown") {
      return [
        "Find the instructions and the things you need.",
        "Choose one small part to begin with.",
        "Work on that part for ten minutes.",
        "Check what you have done, then pick your next step.",
      ].join("\n");
    }
    return mockReplies[mode];
  }
}

class ApiAiService implements AiService {
  async respond(mode: TutorMode, text: string) {
    const response = await fetch("/api/learnease/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, text }),
    });
    if (!response.ok) {
      const error = await response.json() as { error?: string };
      if (response.status === 503 && error.error?.includes("not configured")) {
        return mock.respond(mode, text);
      }
      throw new Error(error.error ?? "The AI tutor is not available right now.");
    }
    const result = await response.json() as { text: string };
    return result.text;
  }
}

const mock = new MockAiService();
const api = new ApiAiService();

export const aiService: AiService = {
  respond(mode, text) {
    return process.env.NEXT_PUBLIC_AI_MODE === "real" ? api.respond(mode, text) : mock.respond(mode, text);
  },
};
