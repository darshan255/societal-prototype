export type LearningMode = "text" | "audio" | "visual" | "interactive";
export type LearnerConcern =
  | "focusing"
  | "organisation"
  | "long-reading"
  | "spelling"
  | "instructions"
  | "other";

export type LearnerProfile = {
  name: string;
  ageGroup: string;
  concerns: LearnerConcern[];
  preferredMode: LearningMode;
  onboardingComplete: boolean;
  adhdSupport: "light" | "some" | "more";
  dyslexiaSupport: "light" | "some" | "more";
};

export type QuizItem = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type Section = {
  id: string;
  title: string;
  text: string;
  visual: string[];
  quiz: QuizItem;
};

export type Lesson = {
  id: string;
  title: string;
  subject: string;
  description: string;
  icon: string;
  color: string;
  duration: string;
  sections: Section[];
};

export type SessionLog = {
  date: string;
  topic: string;
  minutes: number;
  accuracy: number;
};

export type SectionMetric = {
  timeSpentSeconds: number;
  correctAnswers: number;
  attempts: number;
  mode: LearningMode;
  simplifyClicks: number;
  idleEvents: number;
};

export type AdaptationEvent = {
  message: string;
  time: number;
};

export type Settings = {
  font: string;
  fontSize: number;
  letterSpacing: number;
  lineSpacing: number;
  wordSpacing: number;
  theme: "cream" | "blue" | "grey" | "dark";
  ruler: boolean;
  calmMode: boolean;
};

export type LearnerSettings = Settings;

export type TaskPlan = {
  title: string;
  steps: { text: string; done: boolean }[];
};

export type LearnerState = {
  profile: LearnerProfile;
  settings: LearnerSettings;
  completedSections: Record<string, number>;
  sectionMetrics: Record<string, SectionMetric>;
  sessionLogs: SessionLog[];
  focusSessionMinutesByDay: number[];
  tasks: TaskPlan[];
  streak: number;
};
