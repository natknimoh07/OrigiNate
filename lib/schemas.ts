import { z } from "zod";

export const Phrase = z.object({
  phrase: z.string().describe("The reusable phrase itself, without a full sentence around it"),
  meaning: z.string().describe("What it conveys and when to reach for it, in one sentence"),
  example: z.string().describe("One natural spoken sentence using it"),
  replaces: z.string().describe("The plainer or weaker wording it improves on"),
});
export type Phrase = z.infer<typeof Phrase>;

export const Rewording = z.object({
  impression: z.string().describe("How the original comes across to a listener, in one sentence"),
  versions: z.array(
    z.object({
      style: z.enum(["casual", "professional", "eloquent"]),
      text: z.string(),
      why: z.string().describe("What makes this version work, in one short sentence"),
    }),
  ),
  tips: z.array(z.string()).describe("Habits to change, each one or two sentences"),
  phrases: z.array(Phrase),
});
export type Rewording = z.infer<typeof Rewording>;

export const RepFeedback = z.object({
  strength: z.string().describe("One specific thing that worked, quoting it"),
  sharper: z.string().describe("The whole answer, reworded"),
  changes: z.array(
    z.object({
      said: z.string().describe("Their exact words, short"),
      better: z.string(),
      why: z.string(),
    }),
  ),
  phrases: z.array(Phrase),
});
export type RepFeedback = z.infer<typeof RepFeedback>;
