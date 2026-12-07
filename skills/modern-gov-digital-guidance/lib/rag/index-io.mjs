import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
                                                     

export const SPILL_BYTE_LIMIT = 9500;

export function serializeDeterministicGzipIndex(index                   )         {
  const json = JSON.stringify(index);
  const compressed = zlib.gzipSync(Buffer.from(json, "utf8"), {
    level: zlib.constants.Z_BEST_COMPRESSION,
  });
  // Normalize gzip header MTIME bytes (4..7) to 0 and OS byte (9) to 3 (Unix)
  // so builds are byte-identical across Windows, macOS, and Linux.
  if (compressed.length >= 10) {
    compressed[4] = 0;
    compressed[5] = 0;
    compressed[6] = 0;
    compressed[7] = 0;
    compressed[9] = 3;
  }
  return compressed;
}

export function writeDeterministicGzipIndex(
  index                   ,
  outPath        ,
)         {
  const buf = serializeDeterministicGzipIndex(index);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  return buf;
}

export function readGzipIndex(indexPath        )                    {
  const compressed = fs.readFileSync(indexPath);
  const raw = zlib.gunzipSync(compressed).toString("utf8");
  return JSON.parse(raw)                     ;
}

                              
                   
                 
                         
 

export function spillOutputIfOversized(
  content        ,
  label         = "retrieve",
  maxBytes         = SPILL_BYTE_LIMIT,
)              {
  const byteLen = Buffer.byteLength(content, "utf8");
  if (byteLen <= maxBytes) {
    return { spilled: false, output: content };
  }

  const hash = crypto
    .createHash("sha256")
    .update(content)
    .digest("hex")
    .slice(0, 12);
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 32);
  const spillDir = path.join(os.tmpdir(), "modern-gov-digital-guidance");
  fs.mkdirSync(spillDir, { recursive: true });
  const spillFilePath = path.join(spillDir, `${safeLabel}-${hash}.md`);
  fs.writeFileSync(spillFilePath, content, "utf8");

  const footer = [
    "",
    "---",
    `[Output truncated at ${maxBytes}B safety threshold (${byteLen}B total). Full Markdown written to: ${spillFilePath}]`,
    `Read the full file directly to inspect every guide section without terminal truncation.`,
  ].join("\n");

  const footerBytes = Buffer.byteLength(footer, "utf8");
  const previewBudget = Math.max(256, maxBytes - footerBytes - 4);
  const previewLines           = [];
  let previewBytes = 0;
  for (const line of content.split(/\r?\n/).slice(0, 40)) {
    const lineBytes = Buffer.byteLength(line + "\n", "utf8");
    if (previewBytes + lineBytes > previewBudget) {
      if (previewLines.length === 0) {
        previewLines.push(line.slice(0, Math.max(64, previewBudget - 16)) + "...");
      }
      break;
    }
    previewLines.push(line);
    previewBytes += lineBytes;
  }

  const notice = previewLines.join("\n") + footer;

  return { spilled: true, output: notice, spillFilePath };
}
