/**
 * @file ssrf-guard.js
 * @description Block Server-Side Request Forgery on user-supplied webhook URLs.
 * The dashboard fires webhook deliveries server-side, so an attacker (or a
 * prompt-injected local API call) who can set a target URL could otherwise
 * reach the cloud metadata endpoint (169.254.169.254), loopback services, or
 * RFC1918 hosts the dashboard box can see but the internet cannot.
 *
 * Two layers:
 *   - isBlockedLiteralHost(): synchronous, for input-time validation. Rejects
 *     `localhost` and any literal loopback/link-local/private/ULA IP.
 *   - assertResolvedPublic(): async, for delivery time. Resolves the hostname
 *     and rejects if it maps to a blocked address — this defeats DNS-rebinding,
 *     where a name resolves public at validation but private at send.
 *
 * Operators who deliberately target an internal endpoint (self-hosted n8n on a
 * private IP) can opt out with WEBHOOK_ALLOW_PRIVATE=1.
 *
 * @author Son Nguyen <hoangson091104@gmail.com>
 */
const dns = require("node:dns").promises;
const net = require("node:net");

function allowPrivate() {
  return ["1", "true", "yes", "on"].includes(
    String(process.env.WEBHOOK_ALLOW_PRIVATE || "").toLowerCase()
  );
}

/** True for an IPv4 literal in a loopback/link-local/private/CGNAT/reserved range. */
function isBlockedIPv4(ip) {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = p;
  if (a === 0) return true; // 0.0.0.0/8 "this host"
  if (a === 10) return true; // 10/8 private
  if (a === 127) return true; // 127/8 loopback
  if (a === 169 && b === 254) return true; // 169.254/16 link-local (cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16/12 private
  if (a === 192 && b === 168) return true; // 192.168/16 private
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64/10 CGNAT
  if (a >= 224) return true; // multicast + reserved
  return false;
}

/** True for an IPv6 literal that is loopback, link-local, ULA, or IPv4-mapped-private. */
function isBlockedIPv6(ip) {
  const s = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (s === "::1" || s === "::") return true; // loopback / unspecified
  if (s.startsWith("fe80")) return true; // link-local
  if (s.startsWith("fc") || s.startsWith("fd")) return true; // fc00::/7 ULA
  const mapped = s.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/); // IPv4-mapped
  if (mapped) return isBlockedIPv4(mapped[1]);
  return false;
}

function isBlockedAddress(ip) {
  const v = net.isIP(ip);
  if (v === 4) return isBlockedIPv4(ip);
  if (v === 6) return isBlockedIPv6(ip);
  return false;
}

/**
 * Synchronous input-time check on a hostname. Blocks `localhost` and literal
 * private/loopback/link-local IPs. A DNS name that *resolves* to a private IP
 * is not caught here (that needs a lookup) — assertResolvedPublic() covers it.
 */
function isBlockedLiteralHost(hostname) {
  if (allowPrivate()) return false;
  const h = String(hostname || "")
    .toLowerCase()
    .replace(/^\[|\]$/g, "");
  if (!h) return true;
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (net.isIP(h)) return isBlockedAddress(h);
  return false;
}

/**
 * Delivery-time guard. Resolves the URL's hostname and throws if any resolved
 * address is blocked. Call immediately before the outbound fetch. Throws an
 * Error with code "EBLOCKEDHOST" on rejection or "EDNSFAIL" if resolution fails.
 */
async function assertResolvedPublic(url) {
  if (allowPrivate()) return;
  let hostname;
  try {
    hostname = new URL(url).hostname;
  } catch {
    const e = new Error("invalid url");
    e.code = "EBLOCKEDHOST";
    throw e;
  }
  const bare = hostname.replace(/^\[|\]$/g, "");
  if (isBlockedLiteralHost(bare)) {
    const e = new Error(`refusing to reach private/loopback host: ${bare}`);
    e.code = "EBLOCKEDHOST";
    throw e;
  }
  if (net.isIP(bare)) return; // literal public IP, already checked
  let records;
  try {
    records = await dns.lookup(bare, { all: true });
  } catch {
    const e = new Error(`could not resolve host: ${bare}`);
    e.code = "EDNSFAIL";
    throw e;
  }
  for (const r of records) {
    if (isBlockedAddress(r.address)) {
      const e = new Error(`host ${bare} resolves to a blocked address: ${r.address}`);
      e.code = "EBLOCKEDHOST";
      throw e;
    }
  }
}

module.exports = {
  isBlockedLiteralHost,
  isBlockedAddress,
  assertResolvedPublic,
  allowPrivate,
};
