import assert from "node:assert/strict";
import test from "node:test";
import { demoFeedClips } from "@/lib/demo/data";
import {
  buildNightPlan,
  buildPredictionCards,
  buildTonightMissions,
  enrichFeedWithTrustGraph
} from "@/lib/domain/intel";

test("trust scoring is deterministic for same inputs", () => {
  const clips = demoFeedClips().slice(0, 6);
  const runA = enrichFeedWithTrustGraph(clips).map((clip) => clip.trust_explanation);
  const runB = enrichFeedWithTrustGraph(clips).map((clip) => clip.trust_explanation);
  assert.deepEqual(runA, runB);
});

test("prediction fallback degrades gracefully for sparse data", () => {
  const cards = buildPredictionCards(demoFeedClips().slice(0, 1));
  assert.equal(cards.length, 1);
  assert.equal(cards[0].sparse, true);
  assert.equal(cards[0].title, "Signal still forming");
});

test("missions complete when enough qualifying signals exist", () => {
  const missions = buildTonightMissions(demoFeedClips());
  const completed = missions.filter((mission) => mission.completed);
  assert.ok(completed.length >= 1);
});

test("night plan always returns now/next/fallback", () => {
  const plan = buildNightPlan(demoFeedClips());
  assert.ok(plan.now.length > 0);
  assert.ok(plan.next.length > 0);
  assert.ok(plan.fallback.length > 0);
});
