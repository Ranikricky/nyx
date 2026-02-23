import assert from "node:assert/strict";
import test from "node:test";
import { normalizeInstagramHandle } from "@/lib/security/links";
import { hasBlockedLink, hasProfanity } from "@/lib/security/moderation";

test("instagram handle normalization strips unsafe characters", () => {
  assert.equal(normalizeInstagramHandle("@nyx.live"), "nyx.live");
  assert.equal(normalizeInstagramHandle("bad handle !!!"), "");
});

test("chat moderation blocks links", () => {
  assert.equal(hasBlockedLink("join at https://spam.tld"), true);
  assert.equal(hasBlockedLink("queue looks fine"), false);
});

test("chat moderation detects profanity tokens", () => {
  assert.equal(hasProfanity("this is bastard behavior"), true);
  assert.equal(hasProfanity("all good tonight"), false);
});
