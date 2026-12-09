import type { Metadata } from "next";
import "./globals.css";
import "./learnease.css";

export const metadata: Metadata = {
  title: "LearnEase | Learning at your pace",
  description: "A calm, flexible learning support prototype. Small steps, more ways to learn.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
