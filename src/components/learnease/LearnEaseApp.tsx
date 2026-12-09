"use client";

import {
  ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, CheckCircle2,
  CircleHelp, Eye, Focus, Headphones, Heart, Home, Lightbulb, ListChecks, Menu,
  MessageCircle, Pause, Play, Plus, RotateCcw, Settings2, ShieldCheck, Sparkles,
  Sprout, Volume2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, Dispatch, FormEvent, SetStateAction } from "react";
import { lessons, seedState } from "@/data/learnease";
import { aiService } from "@/services/learnease/aiService";
import { adaptLesson } from "@/services/learnease/adaptiveEngine";
import { storageService } from "@/services/learnease/storageService";
import { ttsService } from "@/services/learnease/ttsService";
import type {
  AdaptationEvent, LearnerState, LearningMode, Lesson, LearnerConcern, LearnerSettings,
  SectionMetric,
} from "@/types/learnease";

type Page = "home" | "learn" | "focus" | "tasks" | "writing" | "progress" | "parent" | "settings" | "about" | "onboarding";
type UpdateLearnerState = Dispatch<SetStateAction<LearnerState>>;

const navigation: { id: Page; label: string; icon: typeof Home }[] = [
  { id: "home", label: "My learning", icon: Home },
  { id: "learn", label: "Lessons", icon: BookOpen },
  { id: "focus", label: "Focus time", icon: Focus },
  { id: "tasks", label: "Break it down", icon: ListChecks },
  { id: "writing", label: "Writing helper", icon: Sparkles },
  { id: "progress", label: "My progress", icon: Sprout },
];

const modeLabels: { id: LearningMode; label: string; icon: typeof BookOpen }[] = [
  { id: "text", label: "Read", icon: BookOpen },
  { id: "audio", label: "Listen", icon: Headphones },
  { id: "visual", label: "See it", icon: Eye },
  { id: "interactive", label: "Try it", icon: Sparkles },
];

const concerns: { id: LearnerConcern; label: string }[] = [
  { id: "focusing", label: "Staying focused" },
  { id: "organisation", label: "Staying organised" },
  { id: "long-reading", label: "Reading long text" },
  { id: "spelling", label: "Spelling and writing" },
  { id: "instructions", label: "Remembering instructions" },
  { id: "other", label: "Something else" },
];

function getSupportLevel(selected: LearnerConcern[], area: "focus" | "reading"): LearnerState["profile"]["adhdSupport"] {
  const supportConcerns = area === "focus"
    ? ["focusing", "organisation", "instructions"]
    : ["long-reading", "spelling"];
  const count = selected.filter((item) => supportConcerns.includes(item)).length;
  return count >= 3 ? "more" : count > 0 ? "some" : "light";
}

function supportLabel(level: LearnerState["profile"]["adhdSupport"]) {
  return level === "more" ? "More supports to get started" : level === "some" ? "Some supports to get started" : "A light set of supports";
}

function useLearnerState() {
  const [state, setState] = useState<LearnerState>(seedState);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setState(storageService.load());
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) storageService.save(state);
  }, [ready, state]);
  return [state, setState] as const;
}

function ProgressRing({ value }: { value: number }) {
  return <div className="le-ring" role="img" aria-label={`${value}% weekly progress`} style={{ "--progress": `${value * 3.6}deg` } as CSSProperties}><span><strong>{value}%</strong><small>this week</small></span></div>;
}

function Header({ name, onChat, onReset, onPage }: { name: string; onChat: () => void; onReset: () => void; onPage: (page: Page) => void }) {
  return <header className="le-topbar">
    <button className="le-brand" onClick={() => onPage("home")} aria-label="LearnEase home"><span className="le-brand-mark">l</span><span>learn<span>ease</span></span></button>
    <div className="le-top-actions"><span className="le-safe"><ShieldCheck size={16} /> Your learning space</span><button className="le-icon-btn" onClick={onChat} aria-label="Ask your learning buddy"><MessageCircle size={19} /></button><button className="le-avatar" onClick={() => onPage("settings")} aria-label={`${name}'s profile settings`}>{name.slice(0, 1).toUpperCase()}</button></div>
    <button className="le-reset" onClick={onReset}><RotateCcw size={14} /> Reset demo</button>
  </header>;
}

function Sidebar({ page, onPage, adult }: { page: Page; onPage: (page: Page) => void; adult: boolean }) {
  return <aside className="le-sidebar"><div className="le-side-label">YOUR SPACE</div><nav aria-label="Main navigation">
    {navigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => onPage(id)} className={`le-nav-item ${page === id ? "active" : ""}`} aria-current={page === id ? "page" : undefined}><Icon size={18} /><span>{label}</span>{id === "home" && <span className="le-nav-dot" />}</button>)}
  </nav><div className="le-side-label le-side-more">MORE</div><nav aria-label="More navigation">
    <button onClick={() => onPage("parent")} className={`le-nav-item ${page === "parent" ? "active" : ""}`} aria-current={page === "parent" ? "page" : undefined}><Heart size={18} /><span>{adult ? "Learner view" : "Grown-up view"}</span></button>
    <button onClick={() => onPage("onboarding")} className={`le-nav-item ${page === "onboarding" ? "active" : ""}`} aria-current={page === "onboarding" ? "page" : undefined}><Sprout size={18} /><span>Learner setup</span></button>
    <button onClick={() => onPage("settings")} className={`le-nav-item ${page === "settings" ? "active" : ""}`} aria-current={page === "settings" ? "page" : undefined}><Settings2 size={18} /><span>Reading settings</span></button>
    <button onClick={() => onPage("about")} className={`le-nav-item ${page === "about" ? "active" : ""}`} aria-current={page === "about" ? "page" : undefined}><CircleHelp size={18} /><span>About LearnEase</span></button>
  </nav><div className="le-sidebar-note"><span className="le-note-icon"><Heart size={16} /></span><strong>Your pace is the right pace.</strong><span>Small steps count.</span></div></aside>;
}

function Onboarding({ state, update, finish }: { state: LearnerState; update: UpdateLearnerState; finish: () => void }) {
  const [step, setStep] = useState(0);
  const profile = state.profile;
  const focusSupport = getSupportLevel(profile.concerns, "focus");
  const readingSupport = getSupportLevel(profile.concerns, "reading");
  const patch = (values: Partial<LearnerState["profile"]>) => update((current) => ({ ...current, profile: { ...current.profile, ...values } }));
  return <main className="le-onboard"><div className="le-onboard-card"><span className="le-eyebrow">A LITTLE ABOUT YOU</span><div className="le-steps"><span className="is-current" /><span className={step >= 1 ? "is-current" : ""} /><span className={step >= 2 ? "is-current" : ""} /><span className={step >= 3 ? "is-current" : ""} /></div>
    {step === 0 && <><h1>Let’s make learning feel more like you.</h1><p className="le-muted">This takes about two minutes. There are no wrong answers.</p><label className="le-field">What should we call you?<input value={profile.name} onChange={(e) => patch({ name: e.target.value })} placeholder="Your name" /></label><label className="le-field">Which age group are you in?<select value={profile.ageGroup} onChange={(e) => patch({ ageGroup: e.target.value })}><option>8–12</option><option>13–15</option><option>16–18</option><option>18+</option></select></label></>}
    {step === 1 && <><h1>What can feel tricky?</h1><p className="le-muted">Pick any that feel right today. You can change this later.</p><div className="le-choice-grid">{concerns.map((concern) => <label key={concern.id} className="le-check-card"><input type="checkbox" checked={profile.concerns.includes(concern.id)} onChange={(e) => patch({ concerns: e.target.checked ? [...profile.concerns, concern.id] : profile.concerns.filter((item) => item !== concern.id) })} /><span className="le-checkmark"><Check size={14} /></span>{concern.label}</label>)}</div><fieldset className="le-fieldset"><legend>How do you like to learn?</legend><div className="le-mode-picks">{modeLabels.map((mode) => <button key={mode.id} onClick={() => patch({ preferredMode: mode.id })} className={profile.preferredMode === mode.id ? "selected" : ""}><mode.icon size={18} />{mode.label}</button>)}</div></fieldset></>}
    {step === 2 && <><h1>Your learning preferences</h1><p className="le-muted">A few quick preferences help us pick a comfortable starting point.</p><div className="le-quiz-box"><span>When something feels hard, what helps most?</span>{["A short break and a fresh start", "A picture or example", "Hearing the idea out loud"].map((item, index) => {const selected = (index === 1 && profile.preferredMode === "visual") || (index === 2 && profile.preferredMode === "audio"); return <button key={item} className={`le-quiz-choice ${selected ? "selected" : ""}`} aria-pressed={selected} onClick={() => patch({ preferredMode: index === 1 ? "visual" : index === 2 ? "audio" : "text" })}><span>{String.fromCharCode(65 + index)}</span>{item}</button>;})}</div><div className="le-disclaimer"><ShieldCheck size={18} /><span><strong>A note about this setup</strong><br />This is a learning preference check, not a medical assessment or diagnosis.</span></div></>}
    {step === 3 && <><h1>Your learning space is ready, {profile.name || "friend"}.</h1><p className="le-muted">We’ll use these preferences as a helpful starting point. You can change them whenever you like.</p><div className="le-profile-result"><div><span>Focus and organisation support</span><strong>{supportLabel(focusSupport)}</strong></div><div><span>Reading and writing support</span><strong>{supportLabel(readingSupport)}</strong></div><div><span>Your preferred way to learn</span><strong>{modeLabels.find((mode) => mode.id === profile.preferredMode)?.label}</strong></div></div><div className="le-disclaimer"><ShieldCheck size={18} /><span>These are learning preferences only. They are not a medical assessment or diagnosis.</span></div></>}
    <div className="le-onboard-actions">{step > 0 && <button className="le-button le-button-soft" onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Back</button>}<button className="le-button le-button-primary" onClick={() => step === 3 ? finish() : setStep(step + 1)}>{step === 3 ? "Open my learning space" : step === 2 ? "See my profile" : "Continue"} <ArrowRight size={16} /></button></div>
  </div></main>;
}

function Dashboard({ state, onPage, selectLesson }: { state: LearnerState; onPage: (page: Page) => void; selectLesson: (lesson: Lesson) => void }) {
  const learner = state.profile.name || "friend";
  return <div className="le-page">
    <div className="le-greeting"><div><span className="le-eyebrow">YOUR LEARNING DAY</span><h1>Good to see you, {learner} <span aria-hidden="true">☀️</span></h1><p>Let’s make today feel doable. Pick one small step to begin.</p></div><div className="le-streak"><span>✨</span><div><strong>{state.streak} day streak</strong><small>You showed up. That counts.</small></div></div></div>
    <div className="le-dashboard-grid"><section className="le-panel le-plan-panel"><div className="le-panel-head"><div><span className="le-eyebrow">A GENTLE PLAN</span><h2>Today, one step at a time</h2></div><span className="le-small-badge">3 little steps</span></div><div className="le-task-list">{lessons.map((lesson, index) => {const done = index === 0 && (state.completedSections[lesson.id] ?? 0) >= 6; return <button key={lesson.id} className={`le-task-row ${done ? "done" : ""}`} onClick={() => selectLesson(lesson)}><span className={`le-task-icon ${lesson.color}`}>{done ? <Check size={18} /> : lesson.icon}</span><span className="le-task-copy"><strong>{lesson.title}</strong><small>{index === 0 ? "Continue where you left off" : `${lesson.subject} · ${lesson.duration}`}</small></span><span className="le-task-state">{done ? "Done" : index === 0 ? "Continue" : lesson.duration} <ArrowRight size={15} /></span></button>;})}<button className="le-add-task" onClick={() => onPage("tasks")}><Plus size={16} /> Make a small task from an assignment</button></div></section>
    <section className="le-panel le-progress-panel"><div className="le-panel-head"><div><span className="le-eyebrow">YOUR PROGRESS</span><h2>Look how far you’ve come</h2></div></div><div className="le-progress-content"><ProgressRing value={72} /><div className="le-progress-copy"><strong>Every try helps your brain grow.</strong><p>You spent a little more time learning this week. Nice work showing up.</p><button className="le-text-button" onClick={() => onPage("progress")}>See your progress <ArrowRight size={15} /></button></div></div><div className="le-week-dots">{["M", "T", "W", "T", "F", "S", "S"].map((day, i) => <span key={i} className={i < 4 ? "visited" : ""}>{i < 4 ? <Check size={12} /> : day}</span>)}</div><small className="le-muted">4 days with a little learning</small></section></div>
    <div className="le-section-title"><div><span className="le-eyebrow">PICK UP SOMETHING NEW</span><h2>Your learning shelf</h2></div><button className="le-text-button" onClick={() => onPage("learn")}>All lessons <ArrowRight size={15} /></button></div><div className="le-lesson-grid">{lessons.map((lesson, i) => <article key={lesson.id} className={`le-lesson-card le-card-${lesson.color}`}><div className="le-lesson-icon">{lesson.icon}</div><span className="le-lesson-subject">{lesson.subject} · {lesson.duration}</span><h3>{lesson.title}</h3><p>{lesson.description}</p><div className="le-lesson-footer"><span>{i === 0 ? `${state.completedSections[lesson.id] ?? 0} of 6 steps` : "Ready when you are"}</span><button onClick={() => selectLesson(lesson)} aria-label={`Start ${lesson.title}`}><ArrowRight size={17} /></button></div><div className="le-mini-bar"><span style={{ width: `${((state.completedSections[lesson.id] ?? 0) / 6) * 100}%` }} /></div></article>)}</div>
    <div className="le-soft-banner"><span>🌱</span><div><strong>Learning looks different for everyone.</strong><p>We adapt each little step to what works for you.</p></div><button onClick={() => onPage("about")}>How it works <ArrowRight size={15} /></button></div>
  </div>;
}

function LessonPlayer({ lesson, state, onFinishSection, onAdapt, onFocus, onTrack }: {
  lesson: Lesson; state: LearnerState; onFinishSection: (lesson: Lesson, sectionIndex: number) => void; onAdapt: (event: AdaptationEvent) => void; onFocus: (value: boolean) => void; onTrack: (sectionId: string, update: Partial<SectionMetric>) => void;
}) {
  const [sectionIndex, setSectionIndex] = useState(Math.min(state.completedSections[lesson.id] ?? 0, lesson.sections.length - 1));
  const [mode, setMode] = useState<LearningMode>(state.profile.preferredMode);
  const [simplified, setSimplified] = useState("");
  const [analogy, setAnalogy] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [wrongInARow, setWrongInARow] = useState(0);
  const [simplifyClicks, setSimplifyClicks] = useState(0);
  const [lowerReadingLevel, setLowerReadingLevel] = useState(false);
  const [wordIndex, setWordIndex] = useState(-1);
  const [idleHint, setIdleHint] = useState(false);
  const [rulerY, setRulerY] = useState(0);
  const [sectionStartedAt, setSectionStartedAt] = useState(Date.now());
  const section = lesson.sections[Math.min(sectionIndex, lesson.sections.length - 1)];
  const [focus, setFocus] = useState(false);
  const currentText = simplified || section.text;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      setIdleHint(false);
      clearTimeout(timer);
      timer = setTimeout(() => {
        setIdleHint(true);
        onTrack(section.id, { idleEvents: 1 });
        const event = adaptLesson({ wrongInARow, simplifyClicks, idleSeconds: 60, fastAndCorrect: false, preferredMode: state.profile.preferredMode });
        if (event) onAdapt(event);
      }, 60000);
    };
    window.addEventListener("pointerdown", reset); window.addEventListener("keydown", reset);
    reset();
    return () => { window.removeEventListener("pointerdown", reset); window.removeEventListener("keydown", reset); clearTimeout(timer); };
  }, [section.id, wrongInARow, simplifyClicks, state.profile.preferredMode, onAdapt, onTrack]);
  useEffect(() => () => ttsService.stop(), []);

  async function askAI(kind: "simplify" | "analogy") {
    setLoading(true);
    try {
      const result = await aiService.respond(kind, section.text);
      if (kind === "simplify") { setSimplified(result); setSimplifyClicks((count) => count + 1); if (simplifyClicks + 1 >= 3) setLowerReadingLevel(true); onTrack(section.id, { simplifyClicks: 1 }); }
      else setAnalogy(result);
      if (kind === "simplify") {
        const event = adaptLesson({ wrongInARow, simplifyClicks: simplifyClicks + 1, idleSeconds: 0, fastAndCorrect: false, preferredMode: state.profile.preferredMode });
        if (event) onAdapt(event);
      }
    } catch (error) {
      onAdapt({ message: error instanceof Error ? error.message : "The tutor is resting. Please try again.", time: Date.now() });
    } finally { setLoading(false); }
  }
  function setLearningMode(next: LearningMode) {
    if (next === "audio" && state.settings.calmMode) {
      onAdapt({ message: "Calm mode is on, so audio is paused. Turn off Calm mode in settings when you are ready to listen.", time: Date.now() });
      return;
    }
    setMode(next); onTrack(section.id, { mode: next }); setAnswer(null);
    if (next === "audio") setWordIndex(-1);
    else { ttsService.stop(); setWordIndex(-1); }
  }
  function readAudio(rate: number) {
    if (state.settings.calmMode) {
      onAdapt({ message: "Calm mode is on, so audio is paused. Turn off Calm mode in settings when you are ready to listen.", time: Date.now() });
      return;
    }
    if (!ttsService.speak(currentText, rate, setWordIndex, () => setWordIndex(-1))) {
      onAdapt({ message: "Audio is not available in this browser. You can still read along.", time: Date.now() });
    } else {
      setWordIndex(0);
    }
  }
  function chooseAnswer(index: number) {
    if (answer === section.quiz.answer) return;
    setAnswer(index);
    const timeSpentSeconds = Math.max(0, Math.floor((Date.now() - sectionStartedAt) / 1000));
    setSectionStartedAt(Date.now());
    if (index === section.quiz.answer) {
      setWrongInARow(0);
      onTrack(section.id, { timeSpentSeconds, attempts: 1, correctAnswers: 1, mode });
      const event = adaptLesson({ wrongInARow, simplifyClicks, idleSeconds: 0, fastAndCorrect: wrongInARow === 0 && timeSpentSeconds < 45, preferredMode: state.profile.preferredMode });
      onAdapt(event ?? { message: "Nice work. That answer is right. Let’s keep building on what you know.", time: Date.now() });
      onFinishSection(lesson, sectionIndex);
    } else {
      onTrack(section.id, { timeSpentSeconds, attempts: 1, mode });
      const next = wrongInARow + 1;
      setWrongInARow(next);
      const event = adaptLesson({ wrongInARow: next, simplifyClicks, idleSeconds: 0, fastAndCorrect: false, preferredMode: state.profile.preferredMode });
      if (event) { onAdapt(event); setSimplified(`In simple words: ${section.text.split(".")[0]}.`); setLearningMode(state.profile.preferredMode); }
      else onAdapt({ message: "Nice try. Let’s look at it another way. You can try this question again.", time: Date.now() });
    }
  }
  function moveSection(next: number) {
    const target = Math.max(0, Math.min(lesson.sections.length - 1, next));
    setSectionIndex(target);
    setAnswer(null);
    setSimplified(lowerReadingLevel ? `In simple words: ${lesson.sections[target].text.split(".")[0]}.` : "");
    setAnalogy(""); setWrongInARow(0); setSectionStartedAt(Date.now()); ttsService.stop();
  }
  const nextSection = () => moveSection(sectionIndex + 1);
  const prevSection = () => moveSection(sectionIndex - 1);
  return <div className={`le-page le-player-page ${focus ? "focus-active" : ""}`}>
    <div className="le-player-top"><button className="le-back-link" onClick={() => onFocus(false)}><ArrowLeft size={16} /> Back to lessons</button><span className="le-course-label">{lesson.subject} <span>·</span> {lesson.title}</span><button className={`le-focus-toggle ${focus ? "active" : ""}`} onClick={() => {setFocus(!focus); onFocus(!focus);}}><Focus size={16} /> {focus ? "Exit focus" : "Focus mode"}</button></div>
    <div className="le-step-progress"><div className="le-step-meta"><span>STEP {sectionIndex + 1} OF {lesson.sections.length}</span><span>{Math.round(((sectionIndex + 1) / lesson.sections.length) * 100)}% through</span></div><div className="le-track"><span style={{ width: `${((sectionIndex + 1) / lesson.sections.length) * 100}%` }} /></div></div>
    <div className="le-player-layout"><main className="le-player-main"><div className="le-section-heading"><span className="le-eyebrow">A SMALL STEP</span><h1>{section.title}</h1><p>{lesson.description}</p></div>
      <div className="le-mode-tabs" role="tablist" aria-label="Learning mode">{modeLabels.map(({ id, label, icon: Icon }) => <button key={id} role="tab" aria-selected={mode === id} onClick={() => setLearningMode(id)} className={mode === id ? "selected" : ""}><Icon size={16} />{label}</button>)}</div>
      <section className={`le-content-card le-content-${state.settings.theme}`} aria-label={`${modeLabels.find((m) => m.id === mode)?.label} learning content`}>
        {mode === "text" && <div className={`le-reader ${state.settings.ruler ? "ruler-active" : ""}`} style={{ fontFamily: state.settings.font === "Lexend" ? "Lexend, Trebuchet MS, sans-serif" : state.settings.font === "OpenDyslexic" ? "OpenDyslexic, Comic Sans MS, Trebuchet MS, sans-serif" : "Atkinson Hyperlegible, Arial, sans-serif", fontSize: `${state.settings.fontSize}px`, letterSpacing: `${state.settings.letterSpacing}em`, lineHeight: state.settings.lineSpacing, wordSpacing: `${state.settings.wordSpacing}em`, "--ruler-y": `${rulerY}px` } as CSSProperties} onMouseMove={(e) => setRulerY(e.clientY - e.currentTarget.getBoundingClientRect().top)}>{currentText.split(" ").map((word, i) => {const clean = word.replace(/[^a-z]/gi, "").toLowerCase(); const definitions: Record<string, string> = { fraction: "a part of a whole", whole: "the complete thing, with no parts missing", equal: "the same in size or amount", numerator: "the top number in a fraction", denominator: "the bottom number in a fraction", photosynthesis: "how a plant uses light to make food", chlorophyll: "the green substance in a leaf that catches light", subject: "who or what a sentence is about", verb: "a word that shows an action or state" }; const chunks = clean.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]+(?=[aeiouy]|$))?/g) ?? [clean]; return <button key={`${i}-${word}`} onClick={() => onAdapt({ message: `“${clean}” means ${definitions[clean] ?? "a word used in this sentence"}. Try saying it in parts: ${chunks.join(" · ")}.`, time: Date.now() })} className={`le-reader-word ${wordIndex === i ? "spoken" : ""}`} title={`Tap for the meaning and syllables of ${clean}`}>{word} </button>;})}</div>}
        {mode === "audio" && <div className="le-audio-view"><span className="le-audio-orb"><AudioLines size={30} /></span><h3>{wordIndex >= 0 ? "Reading along with you" : "Ready when you are"}</h3><p>{currentText.split(" ").map((word, i) => <span className={wordIndex === i ? "spoken" : ""} key={i}>{word} </span>)}</p><button className="le-button le-button-primary" disabled={state.settings.calmMode} onClick={() => readAudio(0.75)}><Volume2 size={17} /> Read it slower</button></div>}
        {mode === "visual" && <div className="le-visual-view"><div className="le-visual-emoji">{section.visual[0]}</div><div className="le-visual-cards">{section.visual.slice(1).map((item, i) => <div key={item}><span>{i + 1}</span>{item}</div>)}</div><p>{currentText}</p></div>}
        {mode === "interactive" && <div className="le-quiz-view"><span className="le-quiz-kicker">QUICK CHECK · NO PRESSURE</span><h3>{section.quiz.question}</h3><div className="le-options">{section.quiz.options.map((option, i) => <button key={option} disabled={answer === section.quiz.answer} onClick={() => chooseAnswer(i)} className={answer === i ? i === section.quiz.answer ? "correct" : "incorrect" : answer !== null && i === section.quiz.answer ? "correct" : ""}><span>{String.fromCharCode(65 + i)}</span>{option}{answer !== null && i === section.quiz.answer && <Check size={16} />}</button>)}</div>{answer !== null && <div className={`le-answer-note ${answer === section.quiz.answer ? "right" : ""}`} role="status">{answer === section.quiz.answer ? "That’s it!" : "Not quite. No worries."} {section.quiz.explanation} {wrongInARow >= 2 && " We made this step simpler to help."}</div>}</div>}
      </section>
      <div className="le-reader-controls">{mode === "text" && <><button onClick={() => askAI("simplify")} disabled={loading}><Sparkles size={15} /> {loading ? "One moment…" : "Make it simpler"}</button><button onClick={() => askAI("analogy")} disabled={loading}><Lightbulb size={15} /> Explain another way</button><button onClick={() => readAudio(1)} disabled={state.settings.calmMode}><Volume2 size={15} /> Read to me</button></>}{mode === "audio" && wordIndex >= 0 && <button onClick={() => {ttsService.stop();setWordIndex(-1);}}><Pause size={15} /> Stop reading</button>}</div>
      {(simplified || analogy) && <div className="le-adapted-box"><Sparkles size={17} /><div><strong>{simplified ? "A simpler version" : "A different way to picture it"}</strong><p>{simplified || analogy}</p></div><button onClick={() => {setSimplified("");setAnalogy("");}} aria-label="Close extra explanation"><X size={16} /></button></div>}
      <div className="le-player-footer"><button className="le-button le-button-soft" onClick={prevSection} disabled={sectionIndex === 0}><ArrowLeft size={16} /> Previous</button>{sectionIndex < lesson.sections.length - 1 ? <button className="le-button le-button-primary" onClick={nextSection}>Next small step <ArrowRight size={16} /></button> : <button className="le-button le-button-primary" onClick={() => onAdapt({ message: "Lesson complete. You gave this topic your time and attention. That is worth celebrating.", time: Date.now() })}><Check size={16} /> Finish lesson</button>}</div>
      {idleHint && <div className="le-idle-hint" role="status"><span>🌿</span><div><strong>Want me to read this to you?</strong><small>Take the next step in whatever way feels good.</small></div><button onClick={() => setLearningMode("audio")}>Listen <ArrowRight size={14} /></button><button onClick={() => setIdleHint(false)} aria-label="Dismiss reminder"><X size={15} /></button></div>}
    </main><aside className="le-player-aside"><div className="le-aside-card"><span className="le-aside-icon"><Lightbulb size={18} /></span><strong>Why did the lesson change?</strong><p>When you get stuck, we can make text simpler or switch to your favourite learning mode. You are always in charge.</p><button className="le-text-button" onClick={() => onAdapt({ message: `Your current learning mode is ${mode}. Your profile preference is ${state.profile.preferredMode}. You can change either one any time.`, time: Date.now() })}>About your learning settings <ArrowRight size={14} /></button></div><div className="le-aside-card le-lesson-map"><strong>Your little steps</strong>{lesson.sections.map((item, i) => <button key={item.id} className={i === sectionIndex ? "current" : i < sectionIndex ? "complete" : ""} onClick={() => moveSection(i)}><span>{i < sectionIndex ? <Check size={13} /> : i + 1}</span>{item.title}</button>)}</div><div className="le-aside-card le-buddy-card"><span>💬</span><div><strong>Want a hand?</strong><p>Your learning buddy can help explain this bit.</p><button onClick={() => onAdapt({ message: "Ask me a question about this step, or ask for a different example. Short answers are always okay.", time: Date.now() })}>Ask a question <ArrowRight size={14} /></button></div></div></aside></div>
  </div>;
}

function FocusPage({ onPage, onComplete }: { onPage: (page: Page) => void; onComplete: (minutes: number) => void }) {
  const [minutes, setMinutes] = useState(15);
  const [seconds, setSeconds] = useState(15 * 60);
  const [running, setRunning] = useState(false);
  const [breakTime, setBreakTime] = useState(false);
  const logged = useRef(false);
  useEffect(() => { if (!running) return; const timer = setInterval(() => setSeconds((old) => Math.max(0, old - 1)), 1000); return () => clearInterval(timer); }, [running]);
  useEffect(() => { if (running && seconds === 0 && !logged.current) { logged.current = true; setRunning(false); setBreakTime(true); onComplete(minutes); } }, [minutes, onComplete, running, seconds]);
  function setDuration(value: number) { setMinutes(value); setSeconds(value * 60); setRunning(false); setBreakTime(false); logged.current = false; }
  return <div className="le-page le-focus-page"><div className="le-page-heading"><span className="le-eyebrow">A MOMENT FOR YOU</span><h1>{breakTime ? "Time for a little pause." : "Let’s make space to focus."}</h1><p>{breakTime ? "You did a lovely job showing up. Your next step can wait." : "Choose a gentle time and work on just one small thing."}</p></div>
    {breakTime ? <section className="le-break-card"><span className="le-break-emoji">🌿</span><h2>Pause, stretch, breathe.</h2><p>Have a sip of water. Roll your shoulders. You’ve earned a little rest.</p><button className="le-button le-button-primary" onClick={() => {setBreakTime(false);setSeconds(minutes*60);logged.current = false;}}>Ready for another? <ArrowRight size={16} /></button></section> : <div className="le-timer-panel"><div className="le-timer-presets">{[10, 15, 25].map((n) => <button key={n} className={minutes === n ? "selected" : ""} onClick={() => setDuration(n)}>{n} minutes</button>)}</div><div className="le-timer-ring"><span>{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</span><small>one thing at a time</small></div><div className="le-timer-actions"><button className="le-button le-button-primary" onClick={() => setRunning(!running)}>{running ? <><Pause size={17} /> Pause focus</> : <><Play size={17} /> {seconds < minutes * 60 ? "Keep going" : "Start my focus time"}</>}</button><button className="le-button le-button-soft" onClick={() => {setRunning(false);setSeconds(minutes * 60);logged.current = false;}}>Reset</button></div><p className="le-muted">No rush. You can pause whenever you need.</p></div>}
    <div className="le-focus-tips"><div><span>🧘</span><strong>Take a breath</strong><small>Slow in, slow out.</small></div><div><span>💧</span><strong>Get some water</strong><small>Your brain likes a sip.</small></div><div><span>🧍</span><strong>Stretch a little</strong><small>Small movement helps.</small></div></div><div className="le-soft-banner"><span>🎧</span><div><strong>One small thing is enough.</strong><p>Try a lesson when you are ready.</p></div><button onClick={() => onPage("learn")}>Choose a lesson <ArrowRight size={15} /></button></div>
  </div>;
}

function TasksPage({ state, setState, notify }: { state: LearnerState; setState: UpdateLearnerState; notify: (message: string) => void }) {
  const [assignment, setAssignment] = useState("");
  const [busy, setBusy] = useState(false);
  async function createPlan(e: FormEvent) {
    e.preventDefault(); if (!assignment.trim()) return;
    setBusy(true);
    try {
      const text = await aiService.respond("breakdown", assignment);
      const steps = text.split("\n").filter(Boolean).map((line) => ({ text: line.replace(/^\d+\.\s*/, ""), done: false }));
      setState((current) => ({ ...current, tasks: [{ title: assignment.trim(), steps }, ...current.tasks] })); setAssignment("");
    } catch (error) { notify(error instanceof Error ? error.message : "Could not make steps. Try again."); }
    finally { setBusy(false); }
  }
  function toggleTask(taskIndex: number, stepIndex: number) {
    setState((current) => ({ ...current, tasks: current.tasks.map((task, i) => i !== taskIndex ? task : { ...task, steps: task.steps.map((step, j) => j === stepIndex ? { ...step, done: !step.done } : step) }) }));
  }
  return <div className="le-page"><div className="le-page-heading"><span className="le-eyebrow">ONE THING AT A TIME</span><h1>Make a big task feel smaller.</h1><p>Tell us what you need to do. We’ll make a few gentle first steps.</p></div><form className="le-assignment-form" onSubmit={createPlan}><label htmlFor="assignment">What are you working on?</label><textarea id="assignment" value={assignment} onChange={(e) => setAssignment(e.target.value)} placeholder="For example: prepare a short talk about the solar system…" rows={3} /><div><small>Just your assignment. No personal details needed.</small><button className="le-button le-button-primary" disabled={busy || !assignment.trim()}>{busy ? "Making small steps…" : <><Sparkles size={16} /> Help me break it down</>}</button></div></form><div className="le-task-plans">{state.tasks.length ? state.tasks.map((task, i) => <section key={`${task.title}-${i}`} className="le-panel le-plan-card"><div className="le-panel-head"><div><span className="le-eyebrow">YOUR SMALL STEPS</span><h2>{task.title}</h2></div><span className="le-small-badge">{task.steps.filter((step) => step.done).length} of {task.steps.length} done</span></div>{task.steps.map((step, j) => <label key={j} className={`le-step-check ${step.done ? "done" : ""}`}><input type="checkbox" checked={step.done} onChange={() => toggleTask(i, j)} /><span><Check size={14} /></span>{step.text}</label>)}</section>) : <div className="le-empty-state"><span>🪴</span><strong>Your small steps will show up here.</strong><p>It’s okay to begin with just one.</p></div>}</div><div className="le-disclaimer"><ShieldCheck size={17} /><span>This is a demo helper. It works offline and does not save anything outside this device.</span></div></div>;
}

function WritingPage({ notify }: { notify: (message: string) => void }) {
  const [text, setText] = useState("");
  const [speech, setSpeech] = useState(false);
  const suggestions = useMemo(() => {
    const dictionary: Record<string, string> = { becaus: "because", freind: "friend", thier: "their", recieve: "receive", diffrent: "different", tomorow: "tomorrow", alot: "a lot", wich: "which" };
    return text.split(/\s+/).filter(Boolean).flatMap((word) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, "");
      return dictionary[clean] ? [{ word, suggestion: dictionary[clean] }] : [];
    });
  }, [text]);
  function startSpeech() {
    const SpeechRecognitionClass = (window as Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ?? (window as Window & { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) { notify("Speech-to-text is not available in this browser."); return; }
    const recognition = new SpeechRecognitionClass();
    recognition.lang = "en-US";
    recognition.onresult = (event) => setText((current) => `${current}${current ? " " : ""}${event.results[0][0].transcript}`);
    recognition.onerror = () => { setSpeech(false); notify("We could not hear that. You can type instead."); };
    recognition.onend = () => setSpeech(false);
    recognition.start(); setSpeech(true);
  }
  return <div className="le-page"><div className="le-page-heading"><span className="le-eyebrow">WORDS YOUR WAY</span><h1>Write it your way.</h1><p>Get a gentle nudge with spelling. Your ideas are yours.</p></div><div className="le-writing-layout"><section className="le-writing-card"><label htmlFor="writing">Your writing space</label><textarea id="writing" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Start anywhere. A few words are a great start." /><div className="le-writing-footer"><span>{text.trim() ? text.trim().split(/\s+/).length : 0} words · Just on this device</span><button className="le-button le-button-soft" onClick={startSpeech} aria-pressed={speech}><AudioLines size={16} /> {speech ? "Listening…" : "Speak instead"}</button></div></section><aside className="le-spelling-panel"><span className="le-aside-icon"><Sparkles size={18} /></span><h2>A little spelling help</h2><p>We’ll gently flag a few common spellings. Your meaning always comes first.</p>{suggestions.length ? suggestions.map((item, i) => <div className="le-suggestion" key={`${item.word}-${i}`}><span>Did you mean?</span><strong>{item.word} <ArrowRight size={14} /> {item.suggestion}</strong><button onClick={() => setText((current) => current.replace(new RegExp(`\\b${item.word}\\b`, "i"), item.suggestion))}>Use suggestion</button></div>) : <div className="le-no-suggestions"><span>🌱</span><span>{text ? "No suggestions right now. Keep going." : "Spelling suggestions appear as you write."}</span></div>}<div className="le-disclaimer"><ShieldCheck size={15} /> Your writing stays here in the demo.</div></aside></div></div>;
}
type SpeechRecognitionLike = { lang: string; onresult: ((event: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start(): void };

function ProgressPage({ state }: { state: LearnerState }) {
  const topics = [{ name: "Fractions", value: 68, color: "lavender" }, { name: "Plants", value: 82, color: "mint" }, { name: "Sentences", value: 54, color: "peach" }];
  const accuracyLogs = state.sessionLogs.filter((log) => log.accuracy > 0).slice(-5);
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  return <div className="le-page">
    <div className="le-page-heading"><span className="le-eyebrow">YOUR OWN GROWTH</span><h1>Look at all the ways you’re growing.</h1><p>Progress is personal. Every try counts, even the tricky ones.</p></div>
    <div className="le-stat-grid">
      <div className="le-stat-card"><span>📚</span><strong>{state.sessionLogs.filter((log) => log.accuracy > 0).length}</strong><small>learning sessions</small><em>this week</em></div>
      <div className="le-stat-card"><span>⏱️</span><strong>18 min</strong><small>average focus time</small><em>{state.focusSessionMinutesByDay.filter(Boolean).length} days with focus time</em></div>
      <div className="le-stat-card"><span>🌱</span><strong>{state.streak} days</strong><small>showing up for yourself</small><em>effort badge earned</em></div>
    </div>
    <div className="le-progress-grid">
      <section className="le-panel le-chart-panel"><div className="le-panel-head"><div><span className="le-eyebrow">A LITTLE PRACTICE, OVER TIME</span><h2>Minutes you spent learning</h2></div><span className="le-small-badge">This week</span></div><div className="le-chart-bars" role="img" aria-label="Learning minutes across the last seven sessions"><div className="le-chart-scale"><span>25</span><span>15</span><span>5</span><span>0</span></div>{state.sessionLogs.filter((log) => log.accuracy > 0).slice(-7).map((log, i) => <div className="le-bar-column" key={`${log.date}-${i}`}><div className={`le-bar ${i === 6 ? "today" : ""}`} style={{ height: `${Math.min(100, log.minutes / 25 * 100)}%` }} title={`${log.minutes} minutes`} /><span>{log.date}</span></div>)}</div></section>
      <section className="le-panel le-chart-panel"><div className="le-panel-head"><div><span className="le-eyebrow">PRACTICE IS PAYING OFF</span><h2>Accuracy over time</h2></div></div><div className="le-accuracy-list">{accuracyLogs.map((log, i) => <div key={`${log.date}-${i}`}><span>{log.date}</span><div className="le-mini-bar"><span style={{ width: `${log.accuracy}%` }} /></div><strong>{log.accuracy}%</strong></div>)}</div><p className="le-muted">A wrong answer is just information. You are learning every time.</p></section>
    </div>
    <section className="le-panel le-focus-chart"><div className="le-panel-head"><div><span className="le-eyebrow">GENTLE FOCUS SESSIONS</span><h2>Time you made for focus</h2></div><span className="le-small-badge">Minutes · this week</span></div><div className="le-focus-bars" role="img" aria-label="Focus minutes for each day this week">{state.focusSessionMinutesByDay.map((minutes, i) => <div className="le-bar-column" key={i}><div className="le-focus-bar-wrap"><div className="le-focus-bar" style={{ height: `${Math.max(minutes ? 8 : 0, minutes / 25 * 100)}%` }} title={`${minutes} focus minutes`} /></div><span>{labels[i]}</span></div>)}</div><p className="le-muted">A short session counts just as much as a long one.</p></section>
    <section className="le-panel le-mastery-panel"><div className="le-panel-head"><div><span className="le-eyebrow">YOUR LEARNING SHELF</span><h2>Topics you’re exploring</h2></div></div>{topics.map((topic) => <div className="le-mastery-row" key={topic.name}><span className={`le-mastery-icon ${topic.color}`}>{topic.name === "Plants" ? "✿" : topic.name === "Fractions" ? "◒" : "Aa"}</span><span>{topic.name}</span><div className="le-mini-bar"><span style={{ width: `${topic.value}%` }} /></div><strong>{topic.value}%</strong></div>)}</section>
    <div className="le-badges-row"><div><span>🌟</span><div><strong>Showed up for myself</strong><small>You made time for learning this week</small></div></div><div><span>🧩</span><div><strong>Curious mind</strong><small>You tried a new way to learn</small></div></div><div><span>💚</span><div><strong>Kept going</strong><small>You came back after a tricky moment</small></div></div></div>
  </div>;
}

function ParentPage({ state, setState, notify, selectLesson }: { state: LearnerState; setState: UpdateLearnerState; notify: (message: string) => void; selectLesson: (lesson: Lesson) => void }) {
  const [adult, setAdult] = useState(false);
  const [assign, setAssign] = useState(lessons[0].id);
  const chosen = lessons.find((item) => item.id === assign) ?? lessons[0];
  if (!adult) return <div className="le-page"><div className="le-page-heading"><span className="le-eyebrow">FOR PARENTS & TEACHERS</span><h1>A supportive view, together.</h1><p>Switch to the grown-up view to see a gentle learning summary and adjust a few preferences.</p></div><div className="le-parent-intro"><span>💚</span><h2>Learning is a team effort.</h2><p>This demo view helps a parent or teacher see what is working and offer a next step, without grades or comparisons.</p><button className="le-button le-button-primary" onClick={() => setAdult(true)}>Open grown-up view <ArrowRight size={16} /></button></div><div className="le-disclaimer"><ShieldCheck size={17} /> No real authentication. This demo switch does not protect learner information.</div></div>;
  return <div className="le-page"><div className="le-page-heading le-parent-heading"><div><span className="le-eyebrow">GROWN-UP VIEW · {state.profile.name.toUpperCase()}&apos;S LEARNING</span><h1>Small steps, real progress.</h1><p>A strengths-first snapshot to make learning feel supported.</p></div><button className="le-button le-button-soft" onClick={() => setAdult(false)}>Back to learner view</button></div><div className="le-stat-grid"><div className="le-stat-card"><span>🌱</span><strong>{state.streak} days</strong><small>steady learning streak</small><em>Effort, not a competition</em></div><div className="le-stat-card"><span>📚</span><strong>{state.sessionLogs.filter((log) => log.accuracy > 0).length} sessions</strong><small>across 3 subjects</small><em>Small chunks working well</em></div><div className="le-stat-card"><span>🎧</span><strong>{modeLabels.find((mode) => mode.id === state.profile.preferredMode)?.label}</strong><small>current favourite mode</small><em>Chosen by learner</em></div></div><div className="le-parent-grid"><section className="le-panel"><div className="le-panel-head"><div><span className="le-eyebrow">WHAT’S GOING WELL</span><h2>Strengths to celebrate</h2></div></div><ul className="le-strength-list"><li><CheckCircle2 size={18} /> Shows up for short learning sessions</li><li><CheckCircle2 size={18} /> Growing confidence with visual examples</li><li><CheckCircle2 size={18} /> Returns to a task after a pause</li></ul></section><section className="le-panel"><div className="le-panel-head"><div><span className="le-eyebrow">A LITTLE EXTRA SUPPORT</span><h2>What might help next</h2></div></div><ul className="le-support-list"><li><Lightbulb size={17} /> Break longer reading into small sections</li><li><AudioLines size={17} /> Offer audio when text feels tiring</li><li><Heart size={17} /> Keep celebrating effort and curiosity</li></ul></section></div><section className="le-panel le-assign-panel"><div><span className="le-eyebrow">LEARN TOGETHER</span><h2>Suggest a lesson</h2><p>Choose a lesson to add to the learner’s shelf.</p></div><div className="le-assign-actions"><select value={assign} onChange={(e) => setAssign(e.target.value)} aria-label="Lesson to assign">{lessons.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select><button className="le-button le-button-primary" onClick={() => {selectLesson(chosen);notify(`${chosen.title} is ready on the lesson shelf.`);}}>Add lesson <Plus size={16} /></button></div></section><section className="le-panel le-adult-settings"><div><span className="le-eyebrow">LEARNING PREFERENCES</span><h2>Small settings, learner-led</h2></div><label>Preferred way to learn<select value={state.profile.preferredMode} onChange={(e) => setState((current) => ({ ...current, profile: { ...current.profile, preferredMode: e.target.value as LearningMode } }))}>{modeLabels.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label></section></div>;
}

function SettingsPage({ state, setState }: { state: LearnerState; setState: UpdateLearnerState }) {
  const settings = state.settings;
  const change = (key: keyof LearnerSettings, value: string | number | boolean) => setState((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  return <div className="le-page"><div className="le-page-heading"><span className="le-eyebrow">MAKE THIS SPACE YOURS</span><h1>Find your comfortable settings.</h1><p>Changes save on this device and apply to your lessons.</p></div><div className="le-settings-layout"><section className="le-panel le-settings-controls"><div className="le-settings-group"><h2>Reading comfort</h2><label>Font style<select value={settings.font} onChange={(e) => change("font", e.target.value)}><option>Atkinson Hyperlegible</option><option>Lexend</option><option>OpenDyslexic</option></select></label><div className="le-setting-slider"><label htmlFor="font-size">Text size <span>{settings.fontSize}px</span></label><input id="font-size" type="range" min="16" max="24" value={settings.fontSize} onChange={(e) => change("fontSize", Number(e.target.value))} /></div><div className="le-setting-slider"><label htmlFor="letter-space">Letter spacing <span>{settings.letterSpacing.toFixed(2)}em</span></label><input id="letter-space" type="range" min="0" max="0.12" step="0.01" value={settings.letterSpacing} onChange={(e) => change("letterSpacing", Number(e.target.value))} /></div><div className="le-setting-slider"><label htmlFor="line-space">Line spacing <span>{settings.lineSpacing.toFixed(1)}</span></label><input id="line-space" type="range" min="1.4" max="2.4" step="0.1" value={settings.lineSpacing} onChange={(e) => change("lineSpacing", Number(e.target.value))} /></div><div className="le-setting-slider"><label htmlFor="word-space">Word spacing <span>{settings.wordSpacing.toFixed(2)}em</span></label><input id="word-space" type="range" min="0" max="0.2" step="0.02" value={settings.wordSpacing} onChange={(e) => change("wordSpacing", Number(e.target.value))} /></div></div><div className="le-settings-group"><h2>Page colours</h2><div className="le-theme-options">{(["cream", "blue", "grey", "dark"] as const).map((theme) => <button className={`le-theme-swatch theme-${theme} ${settings.theme === theme ? "selected" : ""}`} key={theme} onClick={() => change("theme", theme)} aria-pressed={settings.theme === theme}><span />{theme[0].toUpperCase() + theme.slice(1)}</button>)}</div></div><div className="le-settings-group"><h2>Focus & comfort</h2><label className="le-toggle-row"><span><strong>Reading ruler</strong><small>Keep your place as you read</small></span><input type="checkbox" checked={settings.ruler} onChange={(e) => change("ruler", e.target.checked)} /></label><label className="le-toggle-row"><span><strong>Calm mode</strong><small>Reduce motion and keep things quiet</small></span><input type="checkbox" checked={settings.calmMode} onChange={(e) => change("calmMode", e.target.checked)} /></label></div></section><aside className="le-panel le-preview-panel"><span className="le-eyebrow">LIVE PREVIEW</span><h2>A little preview of your reading space</h2><div className={`le-preview-reading le-content-${settings.theme}`} style={{fontSize:`${settings.fontSize}px`,lineHeight:settings.lineSpacing,letterSpacing:`${settings.letterSpacing}em`,wordSpacing:`${settings.wordSpacing}em`,fontFamily:settings.font === "Lexend" ? "Arial,sans-serif" : "Trebuchet MS,sans-serif"}}>Fractions show us a part of a whole. Imagine sharing a snack into equal pieces. Each piece is one small part.</div><p className="le-muted">Words stay left-aligned and easy to follow.</p><div className="le-disclaimer"><ShieldCheck size={16} /> These settings are saved on this device.</div></aside></div></div>;
}

function AboutPage({ onPage }: { onPage: (page: Page) => void }) {
  return <div className="le-page"><div className="le-page-heading"><span className="le-eyebrow">LEARNING, MADE MORE HUMAN</span><h1>There isn’t just one way to learn.</h1><p>LearnEase is a learning support prototype that makes room for different minds and different moments.</p></div><div className="le-about-hero"><span>🌿</span><div><h2>Small steps. More ways in.</h2><p>We help students explore lessons in text, audio, visual and interactive formats. The learner stays in charge of the pace.</p></div></div><div className="le-about-grid"><article className="le-panel"><span className="le-eyebrow">THE CHALLENGE</span><h2>One size does not fit every learner.</h2><p>Long reading, busy instructions, spelling, focus and time management can make learning harder. A flexible, calmer experience can make the next step easier to start.</p></article><article className="le-panel"><span className="le-eyebrow">OUR OBJECTIVES</span><h2>Make learning feel possible.</h2><p>Offer smaller learning sections, explain concepts in different ways, build supportive habits and make progress visible without shame or comparison.</p></article></div><div className="le-sdg-row"><div><span>04</span><strong>Quality education</strong><small>Support accessible learning for all.</small></div><div><span>10</span><strong>Reduced inequalities</strong><small>Make room for different needs.</small></div><div><span>03</span><strong>Good health & well-being</strong><small>Encourage a calmer pace.</small></div></div><div className="le-disclaimer"><ShieldCheck size={18} /><span><strong>What this demo is not</strong><br />LearnEase does not diagnose medical conditions, provide therapy, collect real student data or replace a teacher. It has no real authentication.</span></div><button className="le-button le-button-primary" onClick={() => onPage("onboarding")}>Set up a learner profile <ArrowRight size={16} /></button></div>;
}

function ChatPanel({ onClose, lesson }: { onClose: () => void; lesson: Lesson }) {
  const [messages, setMessages] = useState<{ from: "tutor" | "learner"; text: string }[]>([{ from: "tutor", text: "Hi! I’m your learning buddy. What would you like to understand about this lesson?" }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  async function ask(question: string) {
    if (!question.trim()) return;
    setMessages((items) => [...items, { from: "learner", text: question }]); setInput(""); setBusy(true);
    try { const response = await aiService.respond("chat", `${lesson.title}. ${question}`); setMessages((items) => [...items, { from: "tutor", text: response }]); }
    catch (error) { setMessages((items) => [...items, { from: "tutor", text: error instanceof Error ? error.message : "I need a moment. Please try again." }]); }
    finally { setBusy(false); }
  }
  return <div className="le-chat-backdrop" onMouseDown={(e) => {if (e.target === e.currentTarget) onClose();}}><section className="le-chat-panel" role="dialog" aria-modal="true" aria-labelledby="chat-title"><div className="le-chat-head"><div><span>💬</span><div><h2 id="chat-title">Your learning buddy</h2><small>Short, friendly help · {lesson.title}</small></div></div><button onClick={onClose} aria-label="Close chat"><X size={19} /></button></div><div className="le-chat-messages" aria-live="polite">{messages.map((message, i) => <div key={i} className={`le-chat-bubble ${message.from}`}>{message.text}</div>)}{busy && <div className="le-chat-bubble tutor">Thinking of a small step…</div>}</div><div className="le-chat-suggestions"><span>Try asking</span>{["Can you explain this simply?", "Give me an example"].map((item) => <button key={item} onClick={() => ask(item)}>{item}</button>)}</div><form className="le-chat-form" onSubmit={(e) => {e.preventDefault();void ask(input);}}><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a small question…" aria-label="Your question" /><button disabled={!input.trim() || busy} aria-label="Send question"><ArrowRight size={17} /></button></form><div className="le-chat-foot"><AudioLines size={14} /> You can also ask to hear the answer</div></section></div>;
}

export default function LearnEaseApp() {
  const [state, setState] = useLearnerState();
  const [page, setPage] = useState<Page>("home");
  const [lesson, setLesson] = useState<Lesson>(lessons[0]);
  const [chatOpen, setChatOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [notification, setNotification] = useState("");
  const [focusPlayer, setFocusPlayer] = useState(false);
  const [adaptation, setAdaptation] = useState<AdaptationEvent | null>(null);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(""), 5000);
    return () => clearTimeout(timer);
  }, [notification]);
  useEffect(() => {
    document.documentElement.classList.toggle("le-calm-mode", state.settings.calmMode);
    if (state.settings.calmMode) ttsService.stop();
    return () => document.documentElement.classList.remove("le-calm-mode");
  }, [state.settings.calmMode]);

  const notify = useCallback((message: string) => setNotification(message), []);
  function selectLesson(chosen: Lesson) { setLesson(chosen); setPage("learn"); setFocusPlayer(false); }
  function completeSection(activeLesson: Lesson, index: number) {
    setState((current) => {
      const lastLearningLog = current.sessionLogs.reduce((last, item, i) => item.accuracy > 0 ? i : last, -1);
      return {
        ...current,
        completedSections: { ...current.completedSections, [activeLesson.id]: Math.max(current.completedSections[activeLesson.id] ?? 0, index + 1) },
        sessionLogs: current.sessionLogs.map((item, i) => i === lastLearningLog ? { ...item, accuracy: Math.min(100, item.accuracy + 2) } : item),
      };
    });
  }
  const trackSection = useCallback((sectionId: string, update: Partial<SectionMetric>) => {
    setState((current) => {
      const previous = current.sectionMetrics[sectionId] ?? { timeSpentSeconds: 0, correctAnswers: 0, attempts: 0, mode: current.profile.preferredMode, simplifyClicks: 0, idleEvents: 0 };
      return {
        ...current,
        sectionMetrics: {
          ...current.sectionMetrics,
          [sectionId]: {
            timeSpentSeconds: previous.timeSpentSeconds + (update.timeSpentSeconds ?? 0),
            correctAnswers: previous.correctAnswers + (update.correctAnswers ?? 0),
            attempts: previous.attempts + (update.attempts ?? 0),
            mode: update.mode ?? previous.mode,
            simplifyClicks: previous.simplifyClicks + (update.simplifyClicks ?? 0),
            idleEvents: previous.idleEvents + (update.idleEvents ?? 0),
          },
        },
      };
    });
  }, [setState]);
  const recordFocusSession = useCallback((minutes: number) => {
    const weekday = (new Date().getDay() + 6) % 7;
    setState((current) => {
      const focusSessionMinutesByDay = [...current.focusSessionMinutesByDay];
      focusSessionMinutesByDay[weekday] = (focusSessionMinutesByDay[weekday] ?? 0) + minutes;
      return {
        ...current,
        focusSessionMinutesByDay,
        sessionLogs: [...current.sessionLogs, {
          date: new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date()),
          topic: "Focus",
          minutes,
          accuracy: 0,
        }],
      };
    });
  }, [setState]);
  function reset() {
    const fresh = storageService.reset();
    setState(fresh); setPage("home"); setLesson(lessons[0]); setAdaptation(null); setFocusPlayer(false); notify("Your demo data is back to its starting point.");
  }
  const content = (() => {
    if (page === "onboarding") return <Onboarding state={state} update={setState} finish={() => {setState({ ...state, profile: { ...state.profile, onboardingComplete: true, adhdSupport: getSupportLevel(state.profile.concerns, "focus"), dyslexiaSupport: getSupportLevel(state.profile.concerns, "reading") } }); setPage("home"); notify("Your learning space is ready. You can change these preferences any time.");}} />;
    switch (page) {
      case "home": return <Dashboard state={state} onPage={setPage} selectLesson={selectLesson} />;
      case "learn": return <LessonPlayer key={lesson.id} lesson={lesson} state={state} onFinishSection={completeSection} onAdapt={setAdaptation} onFocus={setFocusPlayer} onTrack={trackSection} />;
      case "focus": return <FocusPage onPage={setPage} onComplete={recordFocusSession} />;
      case "tasks": return <TasksPage state={state} setState={setState} notify={notify} />;
      case "writing": return <WritingPage notify={notify} />;
      case "progress": return <ProgressPage state={state} />;
      case "parent": return <ParentPage state={state} setState={setState} notify={notify} selectLesson={selectLesson} />;
      case "settings": return <SettingsPage state={state} setState={setState} />;
      case "about": return <AboutPage onPage={setPage} />;
      default: return <Dashboard state={state} onPage={setPage} selectLesson={selectLesson} />;
    }
  })();

  return <div className={`le-app le-theme-${state.settings.theme} ${focusPlayer ? "le-focus-player" : ""}`}>
    {!focusPlayer && <Header name={state.profile.name} onChat={() => setChatOpen(true)} onReset={reset} onPage={setPage} />}
    {!focusPlayer && <Sidebar page={page} onPage={setPage} adult={page === "parent"} />}
    <div className={`le-main ${focusPlayer ? "le-main-focus" : ""}`}>{content}<footer className="le-footer"><span>Made for learners, at your pace. <Heart size={13} /></span><span>Demo only · No diagnosis · No real student data</span></footer></div>
    {chatOpen && <ChatPanel lesson={lesson} onClose={() => setChatOpen(false)} />}
    {adaptation && <div className="le-adaptation-toast" role="status"><span><Sparkles size={17} /></span><div><strong>Why did the lesson change?</strong><p>{adaptation.message}</p><small>Just for your learning. Change mode any time.</small></div><button aria-label="Dismiss adaptation note" onClick={() => setAdaptation(null)}><X size={16} /></button></div>}
    {notification && <div className="le-notification" role="status">{notification}<button aria-label="Dismiss message" onClick={() => setNotification("")}><X size={15} /></button></div>}
    {!focusPlayer && mobileMoreOpen && <nav className="le-mobile-more" aria-label="More pages">{[...navigation.slice(5), { id: "parent" as Page, label: "Grown-up view", icon: Heart }, { id: "settings" as Page, label: "Reading settings", icon: Settings2 }, { id: "onboarding" as Page, label: "Learner setup", icon: Sprout }, { id: "about" as Page, label: "About LearnEase", icon: CircleHelp }].map(({ id, label, icon: Icon }) => <button key={id} onClick={() => {setPage(id);setMobileMoreOpen(false);}}><Icon size={17} />{label}</button>)}</nav>}
    {!focusPlayer && <nav className="le-mobile-nav" aria-label="Quick navigation">{navigation.slice(0, 5).map(({ id, label, icon: Icon }) => <button key={id} className={page === id ? "active" : ""} onClick={() => setPage(id)}><Icon size={18} /><span>{label}</span></button>)}<button className={mobileMoreOpen ? "active" : ""} aria-expanded={mobileMoreOpen} aria-label="More pages" onClick={() => setMobileMoreOpen(!mobileMoreOpen)}><Menu size={18} /><span>More</span></button></nav>}
  </div>;
}
