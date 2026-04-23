---
name: gpt2-image
description: Generate and edit images using OpenAI's gpt-image-2 model (the latest GPT Image). Supports text-to-image, reference-image editing, masked inpainting, and high-res up to 4K (3840x2160 / 2160x3840). Use when the user wants to create or edit images with OpenAI / gpt-image-2 specifically, asks for "gpt2 image", "gpt image 2", or explicitly wants OpenAI image output instead of Gemini/Nano Banano.
allowed-tools: Read, Write, Edit, Bash, Glob
---

# GPT Image 2 (OpenAI gpt-image-2)

Generate and edit images using OpenAI's latest `gpt-image-2` model. This skill is locked to `gpt-image-2` — do not downgrade to `gpt-image-1`, `gpt-image-1.5`, or `gpt-image-1-mini`.

## Setup

### Step 1: Get an OpenAI API key

1. Go to https://platform.openai.com/api-keys
2. Click **Create new secret key**
3. Copy the key (starts with `sk-`) and save it somewhere safe

### Step 2: Complete Organization Verification (REQUIRED for gpt-image-2)

`gpt-image-2` refuses to run until your OpenAI organization is verified. This is a one-time step.

1. Go to https://platform.openai.com/settings/organization/general
2. Complete identity verification
3. Wait up to 15 minutes for the verification to activate

### Step 3: Export your API key

```bash
# macOS / Linux
export OPENAI_API_KEY=sk-your-key-here

# Windows PowerShell
$env:OPENAI_API_KEY="sk-your-key-here"
```

### Step 4: Install the SDK (one-time)

```bash
npm install openai --prefix ~/.claude/skills/gpt2-image
```

The runner script resolves `openai` from the skill folder, so you only install it once here.

## Quick Start — Generate

```bash
node ~/.claude/skills/gpt2-image/generate.mjs \
  --prompt "A photorealistic beige coffee mug on a wooden table, soft morning light" \
  --size 1024x1024 \
  --quality high \
  --output mug.png
```

## Quick Start — Edit with reference images

Pass one or more `--ref` flags. The model uses these as input references.

```bash
node ~/.claude/skills/gpt2-image/generate.mjs \
  --prompt "Gift basket on white background labeled 'Relax & Unwind' with ribbon, containing all items in the references" \
  --ref body-lotion.png \
  --ref bath-bomb.png \
  --ref incense-kit.png \
  --ref soap.png \
  --size 1024x1024 \
  --quality high \
  --output basket.png
```

## Quick Start — Masked inpainting

Mask must be the same size/format as the first `--ref` image and include an alpha channel where transparent pixels mark the area to replace.

```bash
node ~/.claude/skills/gpt2-image/generate.mjs \
  --prompt "A sunlit indoor lounge area with a pool containing a flamingo" \
  --ref sunlit_lounge.png \
  --mask mask.png \
  --output lounge.png
```

## CLI Flags

| Flag              | Values / Example                                 | Default         | Notes |
|-------------------|--------------------------------------------------|-----------------|-------|
| `--prompt`        | quoted string                                    | (required)      | |
| `--output`        | path                                             | `output.png`    | For `n>1`, files become `output-1.png`, `output-2.png`, … |
| `--size`          | `1024x1024`, `1536x1024`, `1024x1536`, `2048x2048`, `2560x1440`, `3840x2160`, `2160x3840`, `auto` | `1024x1024` | Both edges must be multiples of 16, max edge 3840, ratio ≤ 3:1, pixels between 655,360 and 8,294,400. `2560x1440` = 2K (upper reliability boundary). Above 2K (`3,686,400` px) is experimental. |
| `--quality`       | `low`, `medium`, `high`, `auto`                  | `high`          | Use `low` for fast drafts. For posters with text, `medium` often renders text more reliably and is faster. |
| `--format`        | `png`, `jpeg`, `webp`                            | `png`           | `jpeg` is faster than `png` |
| `--compression`   | `0`–`100`                                        | —               | Only for `jpeg` / `webp` |
| `--background`    | `opaque`, `auto`                                 | —               | `gpt-image-2` does NOT support `transparent` |
| `--moderation`    | `auto`, `low`                                    | `auto`          | `low` = less restrictive |
| `--n`             | `1`–`4`                                          | `1`             | |
| `--ref`           | path (repeatable)                                | —               | Switches to edit mode. Triggers high-fidelity image input (higher token cost). |
| `--mask`          | path                                             | —               | Requires at least one `--ref`. PNG with alpha channel; transparent = area to replace. |

## Size Constraints (gpt-image-2)

- Max edge ≤ **3840 px**
- Both edges must be **multiples of 16**
- Long-edge : short-edge ratio ≤ **3:1**
- Total pixels between **655,360** and **8,294,400**

If you need custom sizes, validate against all four constraints before passing.

## Prompting Fundamentals

Distilled from OpenAI's official `gpt-image-2` prompting guide.

**Structure:** Write prompts in a consistent order — `scene/background → subject → key details → constraints → intended use`. State the use case ("ad", "UI mock", "infographic", "slide") so the model picks the right level of polish.

**Photorealism:** Include the literal word **"photorealistic"** to engage the photorealistic mode. Phrases that help: "real photograph", "taken on a real camera", "iPhone photo", "35mm film". Describe the *medium* (photo / watercolor / 3D render) and add targeted quality levers (*film grain*, *textured brushstrokes*, *macro detail*) when needed. Avoid "studio polish" / "staged" words when you want natural shots.

**Text in images:** Put literal copy in **"quotes"** or **ALL CAPS**. State typography explicitly: font style, size, color, placement. Demand **verbatim rendering, no extra characters**. For uncommon words / brand names, spell them out letter-by-letter. Use `quality=medium` or `high` for small or dense text.

**Composition:** Specify framing (close-up / wide / top-down), perspective (eye-level / low-angle), and lighting (soft diffuse / golden hour / high-contrast). If layout matters, call out placement: "logo top-right", "subject centered with negative space on left".

**People:** Describe scale, body framing, gaze, and interaction with objects. "Full body visible, feet included", "looking down at the book, not at the camera", "hands naturally gripping the handlebars". Helps body proportion and gaze.

**Edits — state invariants + exclusions:**
- Format: **"change only X"** + **"keep everything else the same"**
- Repeat the preserve list on each iteration (prevents drift)
- Include: "do not change face, identity, body shape, pose, hair, expression, background, camera angle, framing, saturation, contrast, layout, labels, arrows, surrounding objects"
- Add "no watermarks, no extra text, no logos/trademarks" when applicable

**Multi-image inputs:** Reference each image by **index + description**. "Image 1: product photo. Image 2: style reference. Apply Image 2's style to Image 1." When compositing: "Put the bird from Image 1 onto the elephant in Image 2, match lighting and perspective."

**Latency vs fidelity:** Start at `quality=low` — often sufficient. Go to `medium` / `high` only for dense/small text, close-up portraits, identity-sensitive edits, or high-resolution outputs.

**Iterate, don't overload:** Start with a clean base prompt, refine with small single-change follow-ups ("warmer lighting", "remove the extra tree", "restore the original background"). Use references like "same style as before" but re-specify critical details when they drift.

## Common Patterns

| Use case | Size | Quality | Key prompt phrases |
|---|---|---|---|
| **Infographic (dense text)** | `1024x1536` | `medium`+ (high for small text) | Labeled sections, explicit typography, "clean classroom handout look" |
| **Translation edit** | same as source | `medium` | "Translate text to X. **Do not change any other aspect of the image.**" |
| **Photorealistic portrait / scene** | `1024x1536` | `high` | "photorealistic", "35mm film", "natural lighting", real texture cues (pores, wear, grain) |
| **Logo generation** | `1024x1024` | `medium` | "original, non-infringing", "flat design, strong silhouette, balanced negative space", `n=4` for variations |
| **Ad / campaign creative** | `1024x1536` | `medium`+ | Written like a creative brief: brand, audience, concept, copy in quotes |
| **Comic strip / multi-panel** | `1024x1536` | `medium` | "N equal-sized panels. Panel 1: … Panel 2: …" — one clear beat per panel |
| **UI mockup** | `1024x1536` | `medium` | Describe as if it exists, not concept art. Mention real elements, spacing, hierarchy |
| **Scientific / educational diagram** | `1536x1024` | `high` | List required components explicitly + what to exclude. "Clean classroom handout, flat icons, clear labels" |
| **Pitch-deck slide** | `1536x1024` or `1536x864` | `high` | Provide real numbers/labels inline. "Looks like a Series A deck, Inter typography, clean data hierarchy" |
| **Style transfer edit** | matches input | `medium` | "Use the same style from the input image. Generate [new subject]." Lock style cues, change subject |
| **Virtual try-on edit** | `1024x1536` | `medium`+ | "Do not change face, body, pose, identity. Replace only clothing. Realistic fabric, match lighting." |
| **Sketch → render** | matches input | `medium` | "Preserve layout, proportions, perspective. Add realistic materials and lighting. Do not add new elements or text." |
| **Product mockup (clean bg)** | `1024x1536` | `medium` | `--background opaque`, "crisp silhouette, no halos/fringing, preserve label legibility, subtle contact shadow" |
| **Billboard / in-image marketing text** | `1024x1536` | `medium`+ | Copy in quotes: "EXACT, verbatim, no extra characters". Specify font, placement, legibility |
| **Lighting / weather transform** | matches input | `medium` | Change only environmental conditions. "Preserve identity, geometry, camera angle, object placement" |
| **Object removal** | matches input | `medium` | "Remove X. **Do not change anything else.**" |
| **Insert person into scene** | `1024x1536` | `medium`+ | "Grounded, photographic look, no cinematic grading." Lock face/identity |
| **Compositing (multi-image)** | `1024x1536` | `medium` | Reference by index, specify what transplants where, "match lighting, perspective, scale, shadows" |

## Important Notes

- **Model is pinned** to `gpt-image-2`. Do not swap in older variants.
- **No transparent backgrounds** on `gpt-image-2`. If the user asks for transparency, tell them to use `nano-banano-pro` (Gemini 3 Pro) instead.
- **Reference images are always high-fidelity** on `gpt-image-2` — no `input_fidelity` parameter; the API rejects it. Factor higher input-token cost for edits with refs.
- **Latency**: complex prompts can take up to ~2 minutes. Very long prompts at `quality=high` sometimes silently error — fall back to `quality=medium` with a tightened prompt.
- **Revised prompt**: Image API returns the generated image only; use the Responses API if you need the model's revised prompt (not covered by this skill's runner).

## Pricing Reference (approx. per image)

| Size        | Low    | Medium  | High    |
|-------------|--------|---------|---------|
| 1024x1024   | $0.006 | $0.053  | $0.211  |
| 1024x1536   | $0.005 | $0.041  | $0.165  |
| 1536x1024   | $0.005 | $0.041  | $0.165  |

Larger sizes (2K, 4K) scale proportionally to pixel count. Edits add input-token cost for reference images.

## Troubleshooting

- **"Organization must be verified"** → complete API Organization Verification at https://platform.openai.com/settings/organization/general before using `gpt-image-2`. Can take up to 15 minutes to activate.
- **"Connection error" on long prompts** → reduce prompt length or drop from `high` to `medium` quality. Sometimes gpt-image-2 silently times out on very dense instructions at high quality.
- **"Invalid size"** → check the four size constraints above.
- **"Cannot find module 'openai'"** → run `npm install openai --prefix ~/.claude/skills/gpt2-image`.
- **Mask has no effect** → confirm the mask PNG has an alpha channel (not a plain black/white PNG).
