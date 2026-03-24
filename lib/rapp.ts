export type TimeBlock = {
  category: string;
  startTime: number; // minutes from midnight
  endTime: number;
};

export type Reflection = {
  mood: number; // 1-10
  note?: string;
};

export type RAPPResult = {
  relaxed: number;
  activeLife: number;
  positiveThinking: number;
  protection: number;
  total: number;
  insights: string[];
  pillars: PillarDetail[];
};

export type PillarDetail = {
  name: string;
  score: number;
  max: number;
  color: string;
  icon: string;
  what_helped: string[];
  what_hurt: string[];
};

// Categories that map to each RAPP pillar
const PILLAR_MAPPING = {
  relaxed: ["sleeping", "meditation", "reflection", "reading"],
  activeLife: ["exercise", "walking", "sport", "travel"],
  positiveThinking: ["learning", "reading", "reflection", "social", "family"],
  protection: ["sleeping", "eating", "selfcare", "meditation"],
};

const IDEAL_HOURS = {
  sleeping: 8,
  exercise: 1,
  meditation: 0.5,
  reading: 1,
};

function getHours(blocks: TimeBlock[], category: string): number {
  return (
    blocks
      .filter((b) => b.category === category)
      .reduce((sum, b) => sum + (b.endTime - b.startTime), 0) / 60
  );
}

function getTotalHours(blocks: TimeBlock[]): number {
  return blocks.reduce((sum, b) => sum + (b.endTime - b.startTime), 0) / 60;
}

export function calculateRAPP(
  blocks: TimeBlock[],
  reflection?: Reflection
): RAPPResult {
  const insights: string[] = [];

  // === RELAXED (25 pts) ===
  const sleepHours = getHours(blocks, "sleeping");
  const meditationHours = getHours(blocks, "meditation");
  const calmHours = getHours(blocks, "reflection") + getHours(blocks, "reading");

  let relaxed = 0;
  // Sleep: up to 15 pts (ideal 7-9 hrs)
  if (sleepHours >= 7 && sleepHours <= 9) relaxed += 15;
  else if (sleepHours >= 6) relaxed += 10;
  else if (sleepHours >= 5) relaxed += 5;
  else relaxed += 2;
  // Meditation: up to 5 pts
  relaxed += Math.min(5, meditationHours * 10);
  // Calm activities: up to 5 pts
  relaxed += Math.min(5, calmHours * 2.5);

  if (sleepHours < 6) insights.push("Sleep was below 6hrs — recovery suffers.");
  if (sleepHours >= 8) insights.push("Great sleep duration supports recovery.");
  if (meditationHours > 0) insights.push("Meditation recorded — supports mental calm.");

  // === ACTIVE LIFE (25 pts) ===
  const exerciseHours = getHours(blocks, "exercise");
  const walkHours = getHours(blocks, "walking");
  const movementHours = exerciseHours + walkHours + getHours(blocks, "sport");

  let activeLife = 0;
  // Exercise: up to 15 pts
  activeLife += Math.min(15, exerciseHours * 15);
  // General movement: up to 7 pts
  activeLife += Math.min(7, movementHours * 3);
  // Bonus for any outdoors/travel: up to 3 pts
  activeLife += Math.min(3, getHours(blocks, "travel") * 1.5);

  if (movementHours === 0) insights.push("No movement tracked today — body needs activity.");
  if (exerciseHours >= 1) insights.push("Exercise logged — physical vitality supported.");

  // === POSITIVE THINKING (25 pts) ===
  const moodScore = reflection?.mood ?? 5;
  const learningHours = getHours(blocks, "learning");
  const socialHours = getHours(blocks, "social") + getHours(blocks, "family");
  const reflectionHours = getHours(blocks, "reflection");

  let positiveThinking = 0;
  // Mood: up to 10 pts
  positiveThinking += (moodScore / 10) * 10;
  // Learning: up to 7 pts
  positiveThinking += Math.min(7, learningHours * 3.5);
  // Connection: up to 5 pts
  positiveThinking += Math.min(5, socialHours * 2.5);
  // Reflection: up to 3 pts
  positiveThinking += Math.min(3, reflectionHours * 3);

  if (moodScore >= 8) insights.push("High mood logged — great mental state today.");
  if (moodScore <= 4) insights.push("Low mood noted — self-compassion matters here.");
  if (learningHours > 0) insights.push("Learning time logged — mind is growing.");

  // === PROTECTION (25 pts) ===
  const eatingHours = getHours(blocks, "eating");
  const selfCareHours = getHours(blocks, "selfcare");
  const totalTrackedHours = getTotalHours(blocks);

  let protection = 0;
  // Eating (consistent meals): up to 8 pts
  if (eatingHours >= 1 && eatingHours <= 2.5) protection += 8;
  else if (eatingHours > 0) protection += 5;
  // Self-care: up to 7 pts
  protection += Math.min(7, selfCareHours * 7);
  // Sleep discipline (already counted in relaxed, bonus): up to 5 pts
  if (sleepHours >= 7) protection += 5;
  else if (sleepHours >= 6) protection += 3;
  // Tracking completeness: up to 5 pts (reward self-awareness)
  if (totalTrackedHours >= 16) protection += 5;
  else if (totalTrackedHours >= 10) protection += 3;
  else if (totalTrackedHours >= 4) protection += 1;

  if (eatingHours === 0) insights.push("No eating tracked — nutrition data missing.");
  if (selfCareHours > 0) insights.push("Self-care logged — protecting your energy.");
  if (totalTrackedHours >= 16) insights.push("Strong tracking consistency — great self-awareness.");

  // Cap all at 25
  relaxed = Math.min(25, Math.round(relaxed * 10) / 10);
  activeLife = Math.min(25, Math.round(activeLife * 10) / 10);
  positiveThinking = Math.min(25, Math.round(positiveThinking * 10) / 10);
  protection = Math.min(25, Math.round(protection * 10) / 10);
  const total = Math.round((relaxed + activeLife + positiveThinking + protection) * 10) / 10;

  const pillars: PillarDetail[] = [
    {
      name: "Relaxed",
      score: relaxed,
      max: 25,
      color: "#2dd4bf",
      icon: "🌊",
      what_helped: [
        sleepHours >= 7 ? `${sleepHours.toFixed(1)}h sleep` : "",
        meditationHours > 0 ? "Meditation" : "",
        calmHours > 0 ? "Calm activities" : "",
      ].filter(Boolean),
      what_hurt: [
        sleepHours < 6 ? "Under 6h sleep" : "",
        meditationHours === 0 ? "No meditation" : "",
      ].filter(Boolean),
    },
    {
      name: "Active Life",
      score: activeLife,
      max: 25,
      color: "#f87171",
      icon: "⚡",
      what_helped: [
        exerciseHours > 0 ? `${(exerciseHours * 60).toFixed(0)}m exercise` : "",
        walkHours > 0 ? "Walking" : "",
      ].filter(Boolean),
      what_hurt: [movementHours === 0 ? "No movement recorded" : ""].filter(Boolean),
    },
    {
      name: "Positive Thinking",
      score: positiveThinking,
      max: 25,
      color: "#a78bfa",
      icon: "✨",
      what_helped: [
        moodScore >= 7 ? `Mood ${moodScore}/10` : "",
        learningHours > 0 ? "Learning time" : "",
        socialHours > 0 ? "Social connection" : "",
      ].filter(Boolean),
      what_hurt: [
        moodScore < 5 ? `Low mood ${moodScore}/10` : "",
        learningHours === 0 ? "No learning" : "",
      ].filter(Boolean),
    },
    {
      name: "Protection",
      score: protection,
      max: 25,
      color: "#fbbf24",
      icon: "🛡",
      what_helped: [
        eatingHours > 0 ? "Meals tracked" : "",
        selfCareHours > 0 ? "Self-care" : "",
        totalTrackedHours >= 12 ? "Strong tracking" : "",
      ].filter(Boolean),
      what_hurt: [
        eatingHours === 0 ? "No eating tracked" : "",
        totalTrackedHours < 8 ? "Low tracking coverage" : "",
      ].filter(Boolean),
    },
  ];

  return { relaxed, activeLife, positiveThinking, protection, total, insights, pillars };
}

export function getRAPPLabel(score: number): { label: string; color: string } {
  if (score >= 90) return { label: "Peak Alignment", color: "#34d399" };
  if (score >= 75) return { label: "Strong Alignment", color: "#2dd4bf" };
  if (score >= 60) return { label: "Balanced", color: "#4f8ef7" };
  if (score >= 45) return { label: "Developing", color: "#fbbf24" };
  if (score >= 30) return { label: "Needs Attention", color: "#fb923c" };
  return { label: "Low Alignment", color: "#f87171" };
}

export const CATEGORIES: Record<string, { label: string; color: string; pillars: string[] }> = {
  sleeping: { label: "Sleeping", color: "#1d4ed8", pillars: ["relaxed", "protection"] },
  eating: { label: "Eating", color: "#d97706", pillars: ["protection"] },
  working: { label: "Working", color: "#16a34a", pillars: [] },
  exercise: { label: "Exercise", color: "#ef4444", pillars: ["activeLife"] },
  learning: { label: "Learning", color: "#7c3aed", pillars: ["positiveThinking"] },
  family: { label: "Family Time", color: "#db2777", pillars: ["positiveThinking"] },
  meditation: { label: "Meditation", color: "#0891b2", pillars: ["relaxed", "protection"] },
  networking: { label: "Networking", color: "#059669", pillars: [] },
  reading: { label: "Reading", color: "#92400e", pillars: ["relaxed", "positiveThinking"] },
  entertainment: { label: "Entertainment", color: "#4338ca", pillars: [] },
  selfcare: { label: "Self Care", color: "#0284c7", pillars: ["protection"] },
  reflection: { label: "Reflection", color: "#6d28d9", pillars: ["relaxed", "positiveThinking"] },
  social: { label: "Social", color: "#be185d", pillars: ["positiveThinking"] },
  travel: { label: "Travel", color: "#b45309", pillars: ["activeLife"] },
  walking: { label: "Walking", color: "#15803d", pillars: ["activeLife"] },
  other: { label: "Other", color: "#475569", pillars: [] },
};
