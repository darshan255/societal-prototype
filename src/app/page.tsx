import type { Metadata } from "next";
import LearnEaseApp from "@/components/learnease/LearnEaseApp";

export const metadata: Metadata = {
  title: "LearnEase | Learning at your pace",
  description: "A calm, flexible learning support prototype. Small steps, more ways to learn.",
};

export default function HomePage() {
  return <LearnEaseApp />;
}
