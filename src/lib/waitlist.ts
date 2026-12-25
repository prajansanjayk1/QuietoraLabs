import type { WorldId } from "@/components/nirata/world/worlds";
import { z } from "zod";

/**
 * The waiting list form. Every question the page asks, the server accepts, the admin page
 * shows and the mail reads is defined here once.
 */
export type Question = {
  id: string;
  ask: string;
  hint?: string;
  required?: boolean;
} & (
  | { kind: "one" | "many"; options: readonly string[] }
  | { kind: "text"; placeholder?: string; long?: boolean }
);

const one = (id: string, ask: string, options: readonly string[], more: Partial<Question> = {}) =>
  ({ id, ask, options, kind: "one", ...more }) as Question;
const many = (id: string, ask: string, options: readonly string[], more: Partial<Question> = {}) =>
  ({ id, ask, options, kind: "many", ...more }) as Question;
const text = (id: string, ask: string, more: Partial<Question> = {}) =>
  ({ id, ask, kind: "text", ...more }) as Question;

export const AGES = [
  "I'm 18 or older",
  "I'm a parent or guardian, joining for someone younger",
] as const;

export const WAITLIST_PARTS: readonly {
  title: string;
  lead: string;
  scene: WorldId;
  questions: readonly Question[];
}[] = [
  {
    title: "About you",
    lead: "Your name and where to write. The rest helps us know who we're building for.",
    scene: "zen",
    questions: [
      one("age", "Who is joining?", AGES, { required: true }),
      one("role", "What fills most of your day?", [
        "School",
        "College or university",
        "Preparing for an exam",
        "A job",
        "Freelance or my own business",
        "Teaching",
        "Something else",
      ]),
      text("goal", "What are you working towards right now?", {
        placeholder: "GATE in February, a thesis, a first app",
      }),
    ],
  },
  {
    title: "Your computer",
    lead: "The first builds go to people whose computers match what we need to test.",
    scene: "study",
    questions: [
      one("windows", "What does it run?", [
        "Windows 11",
        "Windows 10",
        "Windows, not sure which",
        "Mac",
        "Linux",
        "I mostly use a phone",
      ]),
      many("browsers", "Which browsers do you use?", [
        "Chrome",
        "Edge",
        "Firefox",
        "Brave",
        "Opera",
        "Another one",
      ]),
      one("shared", "Is it only yours?", [
        "Yes, only mine",
        "I share it with family",
        "It belongs to my college or company",
      ]),
    ],
  },
  {
    title: "What pulls you away",
    lead: "Be as honest as you like. Nobody outside Quietora Labs sees this.",
    scene: "ocean",
    questions: [
      many("pulls", "Where does the time go?", [
        "YouTube videos",
        "Shorts and Reels",
        "Instagram",
        "WhatsApp or Telegram",
        "Games",
        "Films and series",
        "News and Reddit",
        "Shopping",
        "Work chat and email",
      ]),
      one("when", "When is it hardest to stay with something?", [
        "Morning",
        "Afternoon",
        "Evening",
        "Late at night",
        "All day, honestly",
      ]),
      one("lost", "How much time goes on a bad day?", [
        "Under an hour",
        "One to two hours",
        "Three to four hours",
        "More than four",
      ]),
      many("tried", "What have you tried?", [
        "Another blocker",
        "A Pomodoro timer",
        "Phone in another room",
        "Deleting the apps",
        "Willpower",
        "Nothing yet",
      ]),
      text("stopped", "Why did it stop working?", { long: true }),
    ],
  },
  {
    title: "What you want from Nirata",
    lead: "Your answers decide what we work on first.",
    scene: "forest",
    questions: [
      one("first", "If it did only one thing well, which one?", [
        "Block whole websites",
        "Hide Shorts, feeds and comments",
        "Close games and apps",
        "Time my sessions",
        "Show me where my time went",
        "Give me a calm place to work",
      ]),
      one("strict", "How hard should it be to give in?", [
        "Just remind me",
        "Make me wait a minute",
        "Lock it until the session ends",
        "Lock it for days",
      ]),
      one("price", "Nirata will cost ₹299 a year. How does that sound?", [
        "Fair",
        "Fine, if it really works",
        "A bit high for me",
        "I wouldn't pay for this",
      ]),
      one("help", "Would you like to help us test?", [
        "Send me an early build",
        "I'd also talk to you for 15 minutes",
        "Just tell me when it's ready",
      ]),
    ],
  },
  {
    title: "Last thing",
    lead: "Then you're on the list.",
    scene: "mountain",
    questions: [
      one("heard", "How did you find us?", [
        "A friend",
        "Instagram",
        "LinkedIn",
        "WhatsApp",
        "Search",
        "My college",
        "Somewhere else",
      ]),
      text("note", "Anything else we should know?", { long: true }),
    ],
  },
];

export const WAITLIST_QUESTIONS = WAITLIST_PARTS.flatMap((p) => p.questions);
const byId = new Map(WAITLIST_QUESTIONS.map((q) => [q.id, q]));

export type Answers = Record<string, string>;
/** Several choices are kept as one line, so no option may contain this. */
export const JOIN = "; ";
export const chosen = (value: string | undefined) => (value ? value.split(JOIN) : []);

/** Keeps only answers to questions we asked, and only options we offered. */
export function cleanAnswers(raw: Record<string, string>): Answers {
  const out: Answers = {};
  for (const [id, value] of Object.entries(raw)) {
    const q = byId.get(id);
    if (!q) continue;
    if (q.kind === "text") {
      if (value.trim()) out[id] = value.trim();
      continue;
    }
    const picked = chosen(value).filter((v) => q.options.includes(v));
    if (picked.length) out[id] = q.kind === "one" ? picked[0]! : picked.join(JOIN);
  }
  return out;
}

export const waitlistIdentity = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please write your name")
    .max(120, "That's longer than we can keep"),
  email: z.string().trim().toLowerCase().email("This doesn't look like an email address").max(254),
});
