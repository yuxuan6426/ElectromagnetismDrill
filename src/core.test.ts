import { describe, expect, it } from "vitest";
import { renderToString } from "katex";
import {
  answer,
  bank,
  compare,
  eligible,
  importData,
  initial,
  rate,
  restoreState,
  start,
  submitAnswer,
  type Config,
} from "./core";

const config: Config = {
  profile: "primary",
  mode: "input",
  filter: "all",
  category: "",
  tag: "",
  order: "source",
  length: 1,
};

describe("electromagnetism training", () => {
  it("renders every prompt, solution and concept formula", () => {
    for (const q of bank.questions) {
      const text = [
        q.prompt,
        q.result,
        q.check,
        q.judgment.correct,
        q.judgment.incorrect,
        q.judgment.reason,
        ...q.variants.map((v) => v.solution),
      ].join("\n");
      for (const match of text.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g)) {
        expect(
          () =>
            renderToString(match[1] ?? match[2], {
              displayMode: match[1] !== undefined,
              throwOnError: true,
              strict: "ignore",
            }),
          q.id,
        ).not.toThrow();
      }
    }
  });
  it("loads 26 distinct exercises in six homework groups", () => {
    expect(new Set(bank.questions.map((q) => q.id)).size).toBe(26);
    expect(bank.categories).toHaveLength(6);
    expect(bank.questions.filter((q) => q.categoryId === "3")).toHaveLength(7);
    expect(answer(bank.questions[0], "primary").solution).toContain("\\vec{E}");
  });

  it("adds homework six while preserving original progress and drafts", () => {
    const previous = initial();
    previous.bank = {
      ...bank,
      bankVersion: 1,
      categories: bank.categories.filter((c) => c.id !== "3"),
      questions: bank.questions.filter((q) => q.categoryId !== "3"),
    };
    const practiced = rate(start(previous, config, "1.3-1"), "wrong");
    const started = start(practiced, config, "1.2-5");
    const saved = {
      ...started,
      session: { ...started.session!, draft: "3.1" },
    };
    const restored = restoreState(saved);
    expect(restored.bank.questions).toHaveLength(26);
    expect(restored.attempts).toEqual(saved.attempts);
    expect(restored.progress).toEqual(saved.progress);
    expect(restored.session).toEqual(saved.session);
    expect(importData(JSON.stringify(saved)).data).toEqual(restored);
  });

  it("keeps separately imported banks intact", () => {
    const custom = initial();
    custom.bank = {
      ...bank,
      bankVersion: 1,
      questions: [
        {
          ...bank.questions[0],
          source: { ...bank.questions[0].source, identity: "custom" },
        },
      ],
    };
    expect(restoreState(custom)).toBe(custom);
  });

  it("uses the source diagram polarity for the central resistor current", () => {
    const current = (1.5 / 50 + 1 / 80) / (1 / 50 + 1 / 80 + 1 / 10) / 10;
    expect(current).toBeCloseTo(17 / 530, 12);
    const q = bank.questions.find((q) => q.id === "3.4-1")!;
    expect(q.expected).toBe("17/530");
    expect(answer(q, "primary").solution).toContain("V-1.0");
  });

  it("accepts typographic variants without erasing symbol boundaries", () => {
    expect(compare(" 4 × a ÷ (3 × π) ", "4*a/(3*pi)")).toBe(true);
    expect(compare("m × a² / 2", "m*a^2/2")).toBe(true);
    expect(compare("G 1", "G1")).toBe(false);
    expect(compare("4 × a", "4*a", true)).toBe(false);
  });

  it("records a match once and leaves a differing expression for self-assessment", () => {
    const started = start(initial(), config, "1.3-1");
    const matched = submitAnswer({
      ...started,
      session: { ...started.session!, draft: "０" },
    });
    expect(matched.attempts).toHaveLength(1);
    expect(matched.session?.finished).toBe(true);
    expect(submitAnswer(matched)).toBe(matched);
    const unmatched = submitAnswer({
      ...started,
      session: { ...started.session!, draft: "1" },
    });
    expect(unmatched.attempts).toHaveLength(0);
    expect(unmatched.session?.revealed).toBe(true);
    const wrong = rate(unmatched, "wrong", new Date(2026, 10, 10, 12));
    expect(
      eligible(wrong, { ...config, filter: "wrong" }).map((q) => q.id),
    ).toEqual(["1.3-1"]);
    expect(wrong.progress["1.3-1:common"].due).toBe("2026-11-10");
  });

  it("preserves unfinished drafts and rejects unrelated backups", () => {
    const started = start(initial(), config, "2.3-22");
    const draft = { ...started, session: { ...started.session!, draft: "2" } };
    expect(importData(JSON.stringify(draft))).toEqual({
      type: "backup",
      data: draft,
    });
    expect(() =>
      importData(JSON.stringify({ ...draft, app: "PhysDrill" })),
    ).toThrow();
  });
});
