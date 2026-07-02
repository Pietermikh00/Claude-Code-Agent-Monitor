/**
 * @file Regression tests for the CSRF/SSRF hardening added on top of the
 * GHSA-gr74-4xfh-6jw9 pass:
 *   - isOriginAllowed / sameOriginGuard reject cross-origin browser requests
 *     (the "simple request" CSRF class) while letting curl / same-origin pass.
 *   - the SSRF guard blocks loopback/link-local/private targets (e.g. the cloud
 *     metadata endpoint) by default and honors the WEBHOOK_ALLOW_PRIVATE opt-out.
 */

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const { isOriginAllowed, sameOriginGuard } = require("../lib/security");
const {
  isBlockedLiteralHost,
  isBlockedAddress,
  assertResolvedPublic,
} = require("../lib/ssrf-guard");

function mockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe("isOriginAllowed", () => {
  it("allows a missing Origin (curl / same-origin GET / hook handler)", () => {
    assert.equal(isOriginAllowed(undefined), true);
    assert.equal(isOriginAllowed(""), true);
  });
  it("allows loopback origins", () => {
    assert.equal(isOriginAllowed("http://127.0.0.1:4820"), true);
    assert.equal(isOriginAllowed("http://localhost:5173"), true);
    assert.equal(isOriginAllowed("http://[::1]:4820"), true);
  });
  it("rejects a cross-origin browser page", () => {
    assert.equal(isOriginAllowed("https://evil.example"), false);
    assert.equal(isOriginAllowed("http://attacker.test:8080"), false);
  });
});

describe("sameOriginGuard middleware", () => {
  it("passes a request with no Origin", () => {
    let called = false;
    sameOriginGuard({ headers: {} }, mockRes(), () => (called = true));
    assert.equal(called, true);
  });
  it("passes a loopback Origin", () => {
    let called = false;
    sameOriginGuard(
      { headers: { origin: "http://127.0.0.1:4820" } },
      mockRes(),
      () => (called = true)
    );
    assert.equal(called, true);
  });
  it("blocks a cross-origin POST with 403 (the clear-data CSRF vector)", () => {
    let called = false;
    const res = mockRes();
    sameOriginGuard({ headers: { origin: "https://evil.example" } }, res, () => (called = true));
    assert.equal(called, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.error.code, "EBADORIGIN");
  });
  it("blocks a cross-origin Referer when Origin is absent", () => {
    const res = mockRes();
    let called = false;
    sameOriginGuard({ headers: { referer: "https://evil.example/x" } }, res, () => (called = true));
    assert.equal(called, false);
    assert.equal(res.statusCode, 403);
  });
});

describe("SSRF guard (literal hosts)", () => {
  it("blocks loopback / link-local / private / metadata addresses", () => {
    for (const h of [
      "127.0.0.1",
      "169.254.169.254",
      "10.0.0.5",
      "192.168.1.10",
      "172.16.0.1",
      "0.0.0.0",
      "::1",
      "localhost",
    ]) {
      assert.equal(isBlockedLiteralHost(h), true, `${h} should be blocked`);
    }
  });
  it("allows public hosts", () => {
    for (const h of ["example.com", "8.8.8.8", "1.1.1.1", "hooks.slack.com"]) {
      assert.equal(isBlockedLiteralHost(h), false, `${h} should be allowed`);
    }
  });
  it("classifies IPv4-mapped IPv6 correctly", () => {
    assert.equal(isBlockedAddress("::ffff:127.0.0.1"), true);
    assert.equal(isBlockedAddress("::ffff:8.8.8.8"), false);
  });
  it("honors the WEBHOOK_ALLOW_PRIVATE opt-out", () => {
    process.env.WEBHOOK_ALLOW_PRIVATE = "1";
    try {
      assert.equal(isBlockedLiteralHost("127.0.0.1"), false);
    } finally {
      delete process.env.WEBHOOK_ALLOW_PRIVATE;
    }
  });
});

describe("SSRF guard (delivery-time resolution)", () => {
  it("rejects a URL whose host is a literal metadata IP", async () => {
    await assert.rejects(() => assertResolvedPublic("http://169.254.169.254/latest/meta-data/"), {
      code: "EBLOCKEDHOST",
    });
  });
  it("rejects a loopback URL", async () => {
    await assert.rejects(() => assertResolvedPublic("http://127.0.0.1:9999/hook"), {
      code: "EBLOCKEDHOST",
    });
  });
  it("resolves a public literal IP without throwing", async () => {
    await assert.doesNotReject(() => assertResolvedPublic("https://8.8.8.8/"));
  });
});
