export interface Dimensions {
  dim_confidence: number;
  dim_uncertainty_tolerance: number;
  dim_opportunity_orientation: number;
  dim_ai_disposition: number;
}

export type ArchetypeName =
  | "The Pragmatic Executor"
  | "The Calculated Risk-Taker"
  | "The Visionary Builder"
  | "The Pattern Seeker"
  | "The Cautious Analyst"
  | "The Intuitive Founder";

export interface ArchetypeProfile {
  name: ArchetypeName;
  icon: string; // Lucide icon name
  description: string;
}

export const ARCHETYPES: Record<ArchetypeName, ArchetypeProfile> = {
  "The Pragmatic Executor": {
    name: "The Pragmatic Executor",
    icon: "Wrench",
    description:
      "You don't need the idea to be perfect. You need it to be workable. You ask what would need to be true for this to work, rather than why it might fail. You're the type who ships something imperfect and iterates while others are still in the planning phase.",
  },
  "The Calculated Risk-Taker": {
    name: "The Calculated Risk-Taker",
    icon: "BarChart3",
    description:
      "You're comfortable not knowing everything. You've learned to separate the things worth worrying about from the noise. You build a picture from incomplete data, make a call, and move. Most people find ambiguity paralysing. For you it's just the starting condition.",
  },
  "The Visionary Builder": {
    name: "The Visionary Builder",
    icon: "Lightbulb",
    description:
      "You see possibilities others overlook and you get excited by them. The details don't grip you the way the big picture does. Your instinct is to build toward a vision. That's a genuine strength, though it means you sometimes need someone in the room to stress-test the assumptions.",
  },
  "The Pattern Seeker": {
    name: "The Pattern Seeker",
    icon: "Search",
    description:
      "You like data. You like structure. You want to know what the numbers actually say before committing. You're good at spotting patterns in information that others skim past, which makes your evaluations unusually grounded, even if it means you take a little longer to decide.",
  },
  "The Cautious Analyst": {
    name: "The Cautious Analyst",
    icon: "Shield",
    description:
      "You don't like to be caught out. You want to understand something properly before you commit, and you're honest with yourself about what you don't know yet. That rigour is valuable. The best founders aren't always the boldest. They're the ones who know what they're walking into.",
  },
  "The Intuitive Founder": {
    name: "The Intuitive Founder",
    icon: "Zap",
    description:
      "You don't always know how you know. You just know. You process opportunities through instinct more than analysis, which means you move fast and spot things analytical types miss. Your challenge is trusting that instinct enough to act on it, and building the discipline to separate signal from noise when the stakes are high.",
  },
};

/**
 * First-match-wins classifier per spec. Order matters.
 */
export function classifyArchetype(d: Dimensions): ArchetypeName {
  const { dim_confidence: c, dim_uncertainty_tolerance: u, dim_opportunity_orientation: o, dim_ai_disposition: a } = d;

  // 1. Cautious Analyst: low confidence AND low uncertainty tolerance
  if (c <= 3.5 && u <= 3.5) return "The Cautious Analyst";

  // 2. Calculated Risk-Taker: high confidence + comfortable with ambiguity
  if (c >= 5 && u >= 4.5) return "The Calculated Risk-Taker";

  // 3. Intuitive Founder: confident + low AI reliance (gut over data)
  if (c >= 4.5 && a <= 3.5) return "The Intuitive Founder";

  // 4. Visionary Builder: high opportunity pull + moderate uncertainty tolerance
  if (o >= 5 && c >= 4 && u <= 5) return "The Visionary Builder";

  // 5. Pattern Seeker: AI/data-oriented + decent confidence
  if (a >= 4.5 && c >= 4) return "The Pattern Seeker";

  // 6. Pragmatic Executor: the broad balanced middle (catch-all)
  return "The Pragmatic Executor";
}
