import type { LearnerState, Lesson, SessionLog } from "@/types/learnease";

const makeSection = (
  id: string,
  title: string,
  text: string,
  visual: string[],
  question: string,
  options: string[],
  answer: number,
  explanation: string,
) => ({
  id,
  title,
  text,
  visual,
  quiz: { question, options, answer, explanation },
});

export const lessons: Lesson[] = [
  {
    id: "fractions",
    title: "Fractions made friendly",
    subject: "Maths",
    description: "See how parts fit together, one small step at a time.",
    icon: "◒",
    color: "lavender",
    duration: "8 min",
    sections: [
      makeSection("f1", "A fraction is a part", "A fraction shows part of a whole. Imagine a pizza cut into equal slices. If you take one slice from four, you have one out of four equal parts. We write that as 1/4.", ["🍕", "4 equal slices", "1 slice = 1/4"], "What does a fraction show?", ["A part of a whole", "A type of shape", "A number bigger than all others"], 0, "A fraction describes how many equal parts we have."),
      makeSection("f2", "Meet the numerator", "The top number is the numerator. It tells us how many parts we are talking about. In 3/4, the 3 means three parts.", ["3 ← parts we have", "—", "4 ← total equal parts"], "Which number is the numerator in 2/5?", ["5", "2", "7"], 1, "The numerator is the number on top: 2."),
      makeSection("f3", "Meet the denominator", "The bottom number is the denominator. It tells us how many equal parts make the whole. In 3/4, the whole is split into four parts.", ["3 ← numerator", "—", "4 ← denominator"], "What does the denominator tell us?", ["How many parts we have", "How many equal parts make a whole", "The size of the whole"], 1, "It tells us the total number of equal parts."),
      makeSection("f4", "Equal parts matter", "Fractions work when the parts are equal in size. If one slice is much larger, the slices are not equal parts. Think of sharing a sandwich fairly.", ["🥪 → 🥪 🥪 🥪 🥪", "Same size pieces = fair parts"], "A whole is split into 4 equal parts. What is each part?", ["1/4", "4/1", "1/2"], 0, "One of four equal parts is one quarter."),
      makeSection("f5", "Fractions on a number line", "Fractions can live on a number line. The space from 0 to 1 is one whole. Split it into four equal jumps and each jump is one quarter.", ["0 ──¼── ½── ¾── 1", "Each jump is the same size"], "What is halfway between 0 and 1?", ["1/4", "1/2", "3/4"], 1, "Halfway is one of two equal parts: 1/2."),
      makeSection("f6", "You have got this", "You know the main idea: the top number counts the parts we have, and the bottom number counts all the equal parts. Try spotting fractions around you.", ["3/4", "3 parts we have", "4 equal parts total"], "In 2/3, how many equal parts are there in total?", ["2", "3", "5"], 1, "The denominator, 3, tells us the total parts."),
    ],
  },
  {
    id: "photosynthesis",
    title: "How plants make food",
    subject: "Science",
    description: "Follow sunlight on its journey through a leaf.",
    icon: "✿",
    color: "mint",
    duration: "10 min",
    sections: [
      makeSection("p1", "Meet photosynthesis", "Plants make their own food in a process called photosynthesis. It happens mainly in the leaves. The name is long, but the idea is simple: plants use light to make sugar.", ["🌿 + ☀️ → 🍃", "Light helps a plant make food"], "What do plants make during photosynthesis?", ["Their own food", "Soil", "Sunlight"], 0, "Plants make sugar to use as food."),
      makeSection("p2", "Sunlight gives energy", "Leaves catch energy from sunlight. A green substance called chlorophyll helps capture this light. Think of a leaf as a tiny solar panel.", ["☀️ → 🍃 → ⚡", "Chlorophyll catches light"], "What does the leaf catch?", ["Moonlight", "Energy from sunlight", "Rainbows"], 1, "Sunlight provides the energy for the process."),
      makeSection("p3", "Water travels up", "Roots take in water from the soil. The water travels up through the stem to the leaves. Roots work like tiny drinking straws.", ["🌱 roots → 💧 → 🌿 leaf", "Water moves up the stem"], "Where does a plant take in water?", ["From the air", "From the soil through its roots", "From its flowers"], 1, "The roots absorb water from soil."),
      makeSection("p4", "Leaves take in air", "Leaves take in a gas from the air called carbon dioxide. The tiny openings in leaves let this gas move inside. The plant uses it to make sugar.", ["💨 CO₂ → 🍃", "Tiny leaf openings let air in"], "Which gas does the leaf use?", ["Carbon dioxide", "Helium", "Smoke"], 0, "Carbon dioxide is one of the ingredients."),
      makeSection("p5", "Sugar and oxygen", "With light, water and carbon dioxide, a plant makes sugar. It also releases oxygen into the air. People and animals use oxygen to breathe.", ["☀️ + 💧 + CO₂ → 🍬 + O₂", "Sugar feeds the plant"], "What gas is released into the air?", ["Carbon dioxide", "Oxygen", "Steam"], 1, "Oxygen is released as the plant makes sugar."),
      makeSection("p6", "Put the steps together", "Sunlight, water and carbon dioxide help a leaf make sugar. The plant uses sugar to grow. Oxygen is released. That is photosynthesis, step by step.", ["☀️ sunlight", "💧 water + CO₂", "🍃 makes sugar + O₂"], "Which set gives a plant what it needs?", ["Light, water and carbon dioxide", "Only soil", "Sugar and oxygen"], 0, "Light, water and carbon dioxide are the ingredients."),
    ],
  },
  {
    id: "grammar",
    title: "Build a clear sentence",
    subject: "English",
    description: "Find the subject and action in every sentence.",
    icon: "Aa",
    color: "peach",
    duration: "7 min",
    sections: [
      makeSection("g1", "What makes a sentence?", "A sentence shares a complete thought. It usually starts with a capital letter and ends with punctuation. For example: Birds sing.", ["🔠 Capital letter", "💭 Complete thought", "⏹️ End mark"], "Which is a complete sentence?", ["Running quickly", "The small dog barked.", "Because it was"], 1, "The dog barked is a complete thought."),
      makeSection("g2", "Find the subject", "The subject tells us who or what the sentence is about. In “The cat sleeps,” the cat is the subject. It is the one doing something.", ["The cat → sleeps", "Who? The cat"], "What is the subject in “Rain falls softly”?", ["softly", "falls", "Rain"], 2, "Rain is what the sentence is about."),
      makeSection("g3", "Find the verb", "A verb is an action or a state of being. In “The cat sleeps,” sleeps is the verb. It tells us what the cat does.", ["The cat → sleeps", "What happens? sleeps"], "Which word is the verb in “Birds fly”?", ["Birds", "fly", "the"], 1, "Fly is the action."),
      makeSection("g4", "Add a describing word", "An adjective describes a noun. In “The bright moon shines,” bright tells us more about the moon. A describing word can add a useful detail.", ["bright → moon", "Adjective → noun"], "Which word describes the flower?", ["flower", "red", "grows"], 1, "Red tells us what the flower looks like."),
      makeSection("g5", "Join two ideas", "A joining word can connect ideas. Words like and, but, and because help sentences flow. “I read and I draw” shares two actions.", ["idea + and + idea", "I read and I draw."], "Which word can join two ideas?", ["because", "quickly", "blue"], 0, "Because joins ideas by giving a reason."),
      makeSection("g6", "Try it yourself", "A clear sentence can have a subject and a verb. Add a describing word if it helps. Read your sentence aloud to check that it feels complete.", ["subject + verb + detail", "The curious fox explores."], "In “The curious fox explores,” what is the verb?", ["curious", "fox", "explores"], 2, "Explores is the action."),
    ],
  },
];

export const sampleLogs: SessionLog[] = [
  { date: "Mon", topic: "Fractions", minutes: 12, accuracy: 60 },
  { date: "Tue", topic: "Plants", minutes: 18, accuracy: 72 },
  { date: "Wed", topic: "Fractions", minutes: 15, accuracy: 68 },
  { date: "Thu", topic: "Sentences", minutes: 22, accuracy: 82 },
  { date: "Fri", topic: "Plants", minutes: 19, accuracy: 88 },
  { date: "Sat", topic: "Fractions", minutes: 20, accuracy: 90 },
  { date: "Today", topic: "Fractions", minutes: 8, accuracy: 100 },
];

export const seedState: LearnerState = {
  profile: {
    name: "Sam",
    ageGroup: "13–15",
    concerns: ["focusing", "long-reading", "instructions"],
    preferredMode: "visual",
    onboardingComplete: true,
    adhdSupport: "some",
    dyslexiaSupport: "some",
  },
  settings: {
    font: "Atkinson Hyperlegible",
    fontSize: 18,
    letterSpacing: 0.02,
    lineSpacing: 1.8,
    wordSpacing: 0.04,
    theme: "cream",
    ruler: false,
    calmMode: false,
  },
  completedSections: { fractions: 2, photosynthesis: 3, grammar: 1 },
  sectionMetrics: {},
  sessionLogs: sampleLogs,
  focusSessionMinutesByDay: [10, 0, 15, 0, 10, 0, 0],
  tasks: [],
  streak: 4,
};
