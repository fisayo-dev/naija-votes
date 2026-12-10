import { describe, expect, it } from "vitest";
import { verifyWebhookSignature } from "../src/controllers/verification.controller.js";
import { identityFingerprint, mapStatus, stateFromDocument } from "../src/services/verification.service.js";
import { hmacSha256 } from "../src/utils/crypto.js";

describe("mapStatus", () => {
  it.each([
    ["Approved", "approved"],
    ["APPROVED", "approved"],
    ["Declined", "declined"],
    ["Kyc Expired", "declined"],
    ["Abandoned", "declined"],
    ["In Review", "in_review"],
    ["Not Started", "pending"],
    ["In Progress", "pending"],
  ])("%s -> %s", (input, expected) => expect(mapStatus(input)).toBe(expected));
});

describe("stateFromDocument", () => {
  it("uses the parsed region first", () => {
    expect(stateFromDocument({ parsed_address: { region: "Oyo" }, address: "Lagos" })).toBe("Oyo");
  });
  it("falls back to the address", () => {
    expect(stateFromDocument({ address: "3 Ahmadu Bello Way, Kaduna" })).toBe("Kaduna");
  });
  it("returns null without a document", () => {
    expect(stateFromDocument(null)).toBeNull();
  });
});

describe("identityFingerprint", () => {
  it("ignores formatting in the document number", () => {
    const a = identityFingerprint({ document_type: "ID", document_number: "90F5 B1-23" }, "s1");
    const b = identityFingerprint({ document_type: "ID", document_number: "90f5b123" }, "s2");
    expect(a).toBe(b);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
  it("never collides across sessions when nothing identifying is returned", () => {
    expect(identityFingerprint({}, "s1")).not.toBe(identityFingerprint({}, "s2"));
  });
});

describe("verifyWebhookSignature", () => {
  const body = Buffer.from('{"session_id":"x","status":"Approved"}');
  const now = 1_800_000_000_000;
  const ts = String(now / 1000);
  const sig = hmacSha256("test-webhook-secret", body);

  it("accepts a valid signature", () => expect(verifyWebhookSignature(body, sig, ts, now)).toBe(true));
  it("rejects a tampered body", () => expect(verifyWebhookSignature(Buffer.from("{}"), sig, ts, now)).toBe(false));
  it("rejects stale timestamps", () => expect(verifyWebhookSignature(body, sig, String(now / 1000 - 301), now)).toBe(false));
  it("rejects a missing or malformed signature", () => {
    expect(verifyWebhookSignature(body, undefined, ts, now)).toBe(false);
    expect(verifyWebhookSignature(body, "zz", ts, now)).toBe(false);
  });
});
