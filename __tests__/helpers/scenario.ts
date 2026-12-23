import { expect } from "vitest";

import { scenarioCursors, type Scenario } from "@/assembly/scenario";

type Texts = Readonly<Record<string, string>>;

/**
 * Fails when a cursor starts a step before it ends the one before. The texts tell how long typing
 * at a pace takes.
 */
export function expectTasksInOrder(scenario: Scenario, texts: Texts = {}) {
  for (const [role, tasks] of scenarioCursors(scenario)) {
    let previousEnd = 0;

    for (const { step, start, end, pace } of tasks) {
      const taskEnd = end ?? start + pace * texts[step].length;

      expect(taskEnd, `${role} ends ${step}`).toBeGreaterThan(start);
      expect(start, `${role} starts ${step}`).toBeGreaterThanOrEqual(previousEnd);
      previousEnd = taskEnd;
    }
  }
}

/** Fails when an effect lacks a value for one of its moments. */
export function expectEffectsComplete(scenario: Scenario) {
  for (const { at, style } of scenario.effects ?? []) {
    for (const values of Object.values(style)) expect(values).toHaveLength(at.length);
  }
}

/**
 * The steps the scenario names: those the cursors work on, those of the effects, and those its
 * options refer to.
 */
export function namedSteps(scenario: Scenario) {
  return new Set([
    ...scenarioCursors(scenario).flatMap(([, tasks]) => tasks.map(({ step }) => step)),
    ...(scenario.effects ?? []).flatMap(({ step }) => (step ? [step] : [])),
    ...Object.keys(scenario.steps ?? {}),
    ...Object.values(scenario.steps ?? {}).flatMap((options) => (options?.enabledAfter ? [options.enabledAfter] : [])),
    ...(scenario.stretchLines ? [scenario.stretchLines] : []),
  ]);
}
