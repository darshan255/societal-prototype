export const ttsService = {
  speak(text: string, rate = 1, onWord?: (index: number) => void, onEnd?: () => void) {
    if (!("speechSynthesis" in window)) return false;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.onboundary = (event) => {
      if (event.name === "word") onWord?.(text.slice(0, event.charIndex).trim().split(/\s+/).length);
    };
    utterance.onend = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  },
  stop() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  },
};
