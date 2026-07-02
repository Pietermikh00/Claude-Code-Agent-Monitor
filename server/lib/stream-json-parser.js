/**
 * @file stream-json-parser.js
 * @description Newline-delimited JSON line buffer for parsing `claude
 * --output-format stream-json` output. Reassembles arbitrarily chunked stdout
 * into discrete JSON envelopes (one per line). Robust to partial writes;
 * malformed lines are reported via onError but never throw.
 * @author Son Nguyen <hoangson091104@gmail.com>
 */

// Hard cap on the in-progress line buffer. A hung/misbehaving `claude` that
// emits a huge blob with no newline would otherwise grow buf without bound and
// exhaust memory (worse under many concurrent runs). At the cap we drop the
// partial line and report it rather than accumulate forever.
const MAX_BUFFER_BYTES = 16 * 1024 * 1024;

function createLineParser(onObject, onError) {
  let buf = "";
  return {
    push(chunk) {
      buf += chunk;
      if (buf.length > MAX_BUFFER_BYTES) {
        const dropped = buf.slice(0, buf.lastIndexOf("\n") + 1);
        buf = buf.slice(dropped.length);
        // If still oversized, there's no newline at all — discard the blob.
        if (buf.length > MAX_BUFFER_BYTES) {
          if (typeof onError === "function") {
            onError(new Error(`stream line exceeded ${MAX_BUFFER_BYTES} bytes; dropped`), "");
          }
          buf = "";
        }
      }
      let nlIdx;
      while ((nlIdx = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nlIdx).trim();
        buf = buf.slice(nlIdx + 1);
        if (!line) continue;
        try {
          onObject(JSON.parse(line));
        } catch (err) {
          if (typeof onError === "function") onError(err, line);
        }
      }
    },
    flush() {
      const tail = buf.trim();
      buf = "";
      if (!tail) return;
      try {
        onObject(JSON.parse(tail));
      } catch (err) {
        if (typeof onError === "function") onError(err, tail);
      }
    },
  };
}

module.exports = { createLineParser };
