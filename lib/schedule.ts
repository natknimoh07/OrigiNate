export type ReviewResult = "forgot" | "remembered" | "used";

/** Days until the next review, by stage. */
const DAYS = [1, 2, 4, 9, 21, 45, 90];
export const LAST_STAGE = DAYS.length - 1;

const HOUR = 60 * 60 * 1000;

/**
 * Forgetting starts a phrase over. Remembering moves it one stage on, and using it in real
 * conversation moves it two, because that is the goal.
 */
export function nextReview(stage: number, result: ReviewResult, now = new Date()) {
  const next =
    result === "forgot" ? 0 : Math.min(stage + (result === "used" ? 2 : 1), LAST_STAGE);
  // Four hours short of whole days, so practising a little earlier than yesterday still counts.
  const dueAt = new Date(now.getTime() + (DAYS[next] * 24 - 4) * HOUR);
  return { stage: next, dueAt };
}
