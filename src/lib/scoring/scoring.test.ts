import { describe, expect, it } from "vitest";
import { assessment as config } from "@/config/assessment";
import {
  conditionFor,
  formatPercent,
  levelFor,
  resolveArchetype,
  score,
  spread,
  toPercent,
  type Answers,
} from "@/lib/scoring";
import { healthyLine } from "@/lib/content";

/** Pick, for every question, the option with the given points (or nearest available). */
function answersWith(pointsFor: (qid: string) => number): Answers {
  const out: Answers = {};
  for (const q of config.questions) {
    const want = pointsFor(q.id);
    const best = [...q.options].sort(
      (a, b) => Math.abs(a.points - want) - Math.abs(b.points - want),
    )[0];
    out[q.id] = best.id;
  }
  return out;
}

describe("config", () => {
  it("has 12 questions, 3 per pillar, 4 options each, points 1–5", () => {
    expect(config.questions).toHaveLength(12);
    for (const p of config.pillars) {
      expect(config.questions.filter((q) => q.pillar === p.id)).toHaveLength(3);
    }
    for (const q of config.questions) {
      expect(q.options).toHaveLength(4);
      for (const o of q.options) {
        expect(o.points).toBeGreaterThanOrEqual(1);
        expect(o.points).toBeLessThanOrEqual(5);
        expect(o.text.employee.length).toBeGreaterThan(0);
        expect(o.text.employer.length).toBeGreaterThan(0);
      }
    }
  });

  it("has 10 archetypes with unique ranks 1–10 and unique profiles", () => {
    expect(config.archetypes).toHaveLength(10);
    expect(new Set(config.archetypes.map((a) => a.rank)).size).toBe(10);
    expect(new Set(config.archetypes.map((a) => a.profile)).size).toBe(10);
  });

  it("has High and Low content for every pillar", () => {
    for (const p of config.pillars) {
      expect(config.pillarContent[p.id].High).toBeDefined();
      expect(config.pillarContent[p.id].Low).toBeDefined();
    }
  });
});

describe("bands and levels", () => {
  it.each([
    [100, "Great"],
    [90, "Great"],
    [89.9, "Good"],
    [80, "Good"],
    [79.9, "Fair"],
    [70, "Fair"],
    [60, "Weak"],
    [59.9, "Critical"],
    [0, "Critical"],
  ])("%s%% is %s", (pct, cond) => {
    expect(conditionFor(config, pct)).toBe(cond);
  });

  it("80% is High, below is Low, without float drift", () => {
    expect(levelFor(config, toPercent(12, 15))).toBe("High");
    expect(levelFor(config, toPercent(144, 180))).toBe("High");
    expect(levelFor(config, toPercent(143, 180))).toBe("Low");
  });
});

describe("sample FourthCanvas report", () => {
  // 12 respondents → 180 points possible per pillar.
  it("reproduces the pillar percentages and lands on The Debate Stage", () => {
    const trust = toPercent(142, 180);
    const clarity = toPercent(141, 180);
    const voice = toPercent(164, 180);
    const commitment = toPercent(148, 180);
    expect(formatPercent(trust)).toBe("78.9%");
    expect(formatPercent(clarity)).toBe("78.3%");
    expect(formatPercent(voice)).toBe("91.1%");
    expect(formatPercent(commitment)).toBe("82.2%");
    const profile = [trust, clarity, voice, commitment]
      .map((p) => levelFor(config, p)[0])
      .join("");
    expect(profile).toBe("LLHH");
    expect(resolveArchetype(config, profile).archetype.name).toBe("The Debate Stage");
  });
});

describe("archetype mapping", () => {
  it("maps every one of the 16 profiles", () => {
    for (let i = 0; i < 16; i++) {
      const profile = [8, 4, 2, 1].map((bit) => (i & bit ? "H" : "L")).join("");
      const { archetype } = resolveArchetype(config, profile);
      expect(archetype).toBeDefined();
    }
  });

  it("sends unmapped profiles to the nearest, less healthy on ties", () => {
    // HLLL: distance 1 from LLLL(10), HHLL(7)… — less healthy wins → rank 10.
    const r = resolveArchetype(config, "HLLL");
    expect(r.directMatch).toBe(false);
    expect(r.archetype.rank).toBe(10);
  });

  it("respects overrides", () => {
    const withOverride = { ...config, profileOverrides: { HLLL: "quiet-office" } };
    expect(resolveArchetype(withOverride, "HLLL").archetype.id).toBe("quiet-office");
  });
});

describe("score()", () => {
  it("scores a perfect solo response as 100% / rank 1", () => {
    const r = score(config, [answersWith(() => 5)]);
    expect(r.percent).toBe(100);
    expect(r.profile).toBe("HHHH");
    expect(r.archetype.rank).toBe(1);
    expect(r.possible).toBe(60);
  });

  it("scores the worst solo response as LLLL / rank 10", () => {
    const r = score(config, [answersWith(() => 1)]);
    expect(r.percent).toBe(20);
    expect(r.condition).toBe("Critical");
    expect(r.archetype.rank).toBe(10);
  });

  it("reads healthy answers as 'X of 3 answers healthy' for solo", () => {
    const r = score(config, [answersWith(() => 5)]);
    expect(healthyLine(r.pillars.trust)).toBe("3 of 3 answers healthy");
  });

  it("aggregates a team and counts High people per pillar", () => {
    const good = answersWith(() => 5);
    const bad = answersWith(() => 1);
    const r = score(config, [good, good, good, bad, bad]);
    expect(r.respondents).toBe(5);
    expect(r.possible).toBe(300);
    expect(r.pillars.voice.highPeople).toBe(3);
    expect(r.pillars.voice.lowPeople).toBe(2);
    expect(r.pillars.voice.totalAnswers).toBe(15);
  });

  it("rejects incomplete answers", () => {
    const a = answersWith(() => 5);
    delete a.T1;
    expect(() => score(config, [a])).toThrow();
  });
});

describe("spread()", () => {
  it("counts options and rates disagreement", () => {
    const good = answersWith(() => 5);
    const bad = answersWith(() => 1);
    const s = spread(config, [good, good, bad, bad]);
    const t1 = s.find((x) => x.questionId === "T1")!;
    expect(t1.total).toBe(4);
    expect(t1.counts[good.T1]).toBe(2);
    expect(t1.counts[bad.T1]).toBe(2);
    expect(t1.disagreement).toBeCloseTo(0.5, 5);
    const unanimous = spread(config, [good, good]).find((x) => x.questionId === "T1")!;
    expect(unanimous.disagreement).toBe(0);
  });
});
