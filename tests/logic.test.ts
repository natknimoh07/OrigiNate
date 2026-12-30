import { describe, expect, it } from "vitest";
import { mayUseAi } from "@/lib/access";
import { LAST_STAGE, nextReview } from "@/lib/schedule";
import { measure } from "@/lib/speech";

describe("mayUseAi", () => {
  it("allows nobody when the list is empty", () => {
    expect(mayUseAi("a@example.com", "")).toBe(false);
    expect(mayUseAi("", " , ")).toBe(false);
  });
  it("covers +tag accounts of a listed address", () => {
    expect(mayUseAi("Me+work@Example.com", "x@y.z, me@example.com")).toBe(true);
  });
  it("rejects other people and other domains", () => {
    expect(mayUseAi("me@evil.com", "me@example.com")).toBe(false);
    expect(mayUseAi("you@example.com", "me@example.com")).toBe(false);
  });
});

describe("nextReview", () => {
  const now = new Date("2026-12-30T12:00:00Z");
  it("starts over when forgotten and is due again by the same time tomorrow", () => {
    const next = nextReview(4, "forgot", now);
    expect(next.stage).toBe(0);
    expect(next.dueAt.toISOString()).toBe("2026-12-31T08:00:00.000Z");
  });
  it("moves further when the phrase was used for real", () => {
    expect(nextReview(1, "remembered", now).stage).toBe(2);
    expect(nextReview(1, "used", now).stage).toBe(3);
  });
  it("stops at the last stage", () => {
    expect(nextReview(LAST_STAGE, "used", now).stage).toBe(LAST_STAGE);
  });
});

describe("measure", () => {
  it("counts whole filler words only", () => {
    const { fillers } = measure("Um, the umbrella was, you know, actually factually um fine", 30);
    expect(fillers).toEqual([
      { word: "um", count: 2 },
      { word: "you know", count: 1 },
      { word: "actually", count: 1 },
    ]);
  });
  it("gives a pace only for a real recording", () => {
    expect(measure("one two three", null).wordsPerMinute).toBeNull();
    expect(measure("word ".repeat(60), 30).wordsPerMinute).toBe(120);
  });
});
