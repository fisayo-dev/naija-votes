import type { IncomingMessage } from "node:http";
import { describe, expect, it } from "vitest";
import { arcjetRequest, resolveClient } from "../src/middlewares/client.js";

const KEY = "test-internal-key-test-internal-key-0000";
const req = (headers: Record<string, string>) =>
  ({ headers, socket: { remoteAddress: "10.0.0.9" }, method: "POST", url: "/v1/votes", httpVersion: "1.1" }) as unknown as IncomingMessage;

describe("resolveClient", () => {
  it("trusts forwarded IP and user agent only with the internal key", () => {
    const c = resolveClient(req({ "x-internal-key": KEY, "x-client-ip": "102.89.1.2", "x-client-user-agent": "Mozilla/5.0", "user-agent": "node" }), "10.0.0.9");
    expect(c).toEqual({ ip: "102.89.1.2", userAgent: "Mozilla/5.0", trusted: true });
  });

  it("ignores forwarded headers with a wrong or missing key", () => {
    for (const key of ["nope", undefined]) {
      const headers: Record<string, string> = { "x-client-ip": "1.2.3.4", "x-client-user-agent": "Mozilla/5.0", "user-agent": "curl/8" };
      if (key) headers["x-internal-key"] = key;
      expect(resolveClient(req(headers), "10.0.0.9")).toEqual({ ip: "10.0.0.9", userAgent: "curl/8", trusted: false });
    }
  });

  it("rejects a forwarded value that isn't an IP", () => {
    expect(resolveClient(req({ "x-internal-key": KEY, "x-client-ip": "evil, 1.2.3.4" }), "10.0.0.9").ip).toBe("10.0.0.9");
  });
});

describe("arcjetRequest", () => {
  it("never sends credentials or the internal key to Arcjet", () => {
    const r = req({ authorization: "Bearer secret", cookie: "a=b", "x-internal-key": KEY, "x-client-ip": "1.2.3.4", "user-agent": "node", accept: "application/json" });
    const out = arcjetRequest(r, { ip: "1.2.3.4", userAgent: "Mozilla/5.0", trusted: true });
    expect(out.headers).toEqual({ accept: "application/json", "user-agent": "Mozilla/5.0" });
  });
});
