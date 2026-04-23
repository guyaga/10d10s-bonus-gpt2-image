#!/usr/bin/env node
// gpt2-image skill runner — locked to OpenAI gpt-image-2
// Usage:
//   node generate.mjs --prompt "..." [--output out.png] [--size 1024x1024]
//     [--quality high] [--format png] [--compression 80] [--background opaque]
//     [--moderation auto] [--n 1] [--ref path]... [--mask path]

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

let OpenAI, toFile;
try {
  const mod = require("openai");
  OpenAI = mod.default || mod.OpenAI;
  toFile = mod.toFile;
} catch (e) {
  console.error(
    "Error: 'openai' package not found.\n" +
      "Install it in the skill folder:\n" +
      "  npm install openai --prefix ~/.claude/skills/gpt2-image"
  );
  process.exit(1);
}

const MODEL = "gpt-image-2";

function parseArgs(argv) {
  const args = { refs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    switch (a) {
      case "--prompt": args.prompt = next(); break;
      case "--output": args.output = next(); break;
      case "--size": args.size = next(); break;
      case "--quality": args.quality = next(); break;
      case "--format": args.format = next(); break;
      case "--compression": args.compression = Number(next()); break;
      case "--background": args.background = next(); break;
      case "--moderation": args.moderation = next(); break;
      case "--n": args.n = Number(next()); break;
      case "--ref": args.refs.push(next()); break;
      case "--mask": args.mask = next(); break;
      case "-h":
      case "--help": args.help = true; break;
      default:
        console.error(`Unknown flag: ${a}`);
        process.exit(1);
    }
  }
  return args;
}

function printHelp() {
  console.log(`gpt2-image — generate images with OpenAI gpt-image-2

Required:
  --prompt "..."          Text prompt

Optional:
  --output <path>         Output file (default: output.png; for n>1: output-1.png, output-2.png, ...)
  --size <WxH>            1024x1024 (default), 1536x1024, 1024x1536, 2048x2048, 3840x2160, 2160x3840, auto
  --quality <q>           low | medium | high (default) | auto
  --format <f>            png (default) | jpeg | webp
  --compression <0-100>   Compression for jpeg/webp
  --background <b>        opaque | auto  (transparent NOT supported on gpt-image-2)
  --moderation <m>        auto (default) | low
  --n <1-4>               Number of images (default: 1)
  --ref <path>            Reference image (repeatable). Switches to edit mode.
  --mask <path>           Mask PNG with alpha channel. Requires --ref.
`);
}

function inferMime(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return ext === ".jpg" || ext === ".jpeg"
    ? "image/jpeg"
    : ext === ".webp"
    ? "image/webp"
    : "image/png";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help || !args.prompt) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  if (!process.env.OPENAI_API_KEY) {
    console.error("Error: OPENAI_API_KEY is not set.");
    process.exit(1);
  }

  if (args.mask && args.refs.length === 0) {
    console.error("Error: --mask requires at least one --ref image.");
    process.exit(1);
  }

  if (args.background === "transparent") {
    console.error(
      "Error: gpt-image-2 does not support transparent backgrounds. Use 'opaque' or 'auto'."
    );
    process.exit(1);
  }

  const client = new OpenAI({ timeout: 600000, maxRetries: 2 });
  const isEdit = args.refs.length > 0;

  const common = {
    model: MODEL,
    prompt: args.prompt,
    ...(args.size ? { size: args.size } : {}),
    ...(args.quality ? { quality: args.quality } : {}),
    ...(args.format ? { output_format: args.format } : {}),
    ...(Number.isFinite(args.compression)
      ? { output_compression: args.compression }
      : {}),
    ...(args.background ? { background: args.background } : {}),
    ...(args.moderation ? { moderation: args.moderation } : {}),
    ...(args.n ? { n: args.n } : {}),
  };

  console.log(
    `[gpt2-image] mode=${isEdit ? "edit" : "generate"} model=${MODEL} ` +
      `size=${args.size || "1024x1024"} quality=${args.quality || "high"}` +
      (args.refs.length ? ` refs=${args.refs.length}` : "") +
      (args.mask ? " mask=yes" : "")
  );

  let result;
  if (isEdit) {
    const images = await Promise.all(
      args.refs.map(async (p) =>
        toFile(fs.createReadStream(p), path.basename(p), { type: inferMime(p) })
      )
    );
    const editParams = { ...common, image: images };
    if (args.mask) {
      editParams.mask = await toFile(
        fs.createReadStream(args.mask),
        path.basename(args.mask),
        { type: inferMime(args.mask) }
      );
    }
    result = await client.images.edit(editParams);
  } else {
    result = await client.images.generate(common);
  }

  const outBase = args.output || "output.png";
  const ext = path.extname(outBase) || ".png";
  const stem = outBase.slice(0, outBase.length - ext.length);
  const items = result.data || [];

  if (items.length === 0) {
    console.error("No image data returned.");
    process.exit(1);
  }

  const written = [];
  items.forEach((item, idx) => {
    const b64 = item.b64_json;
    if (!b64) {
      console.error(`Image ${idx} missing b64_json; skipping.`);
      return;
    }
    const filePath =
      items.length === 1 ? outBase : `${stem}-${idx + 1}${ext}`;
    fs.writeFileSync(filePath, Buffer.from(b64, "base64"));
    written.push(filePath);
  });

  console.log(`[gpt2-image] saved: ${written.join(", ")}`);
}

main().catch((err) => {
  console.error("[gpt2-image] error:", err?.message || err);
  if (err?.response?.data) console.error(err.response.data);
  process.exit(1);
});
