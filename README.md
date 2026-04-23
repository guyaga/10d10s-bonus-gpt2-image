# 🎁 Bonus: GPT Image 2

> **10 Days 10 Skills — course bonus**
> Generate and edit images with OpenAI's latest image model (`gpt-image-2`).

![Cover](cover.jpg)

This skill plugs OpenAI's `gpt-image-2` into Claude Code so you can generate images, edit photos with references, and do masked inpainting — all from a prompt.

It's a **complement** to [Day 1 (nano-banano-pro / Gemini 3 Pro)](https://github.com/guyaga/10d10s-day01-image-generation). Use `gpt-image-2` when you want OpenAI's specific style, don't have a Gemini key, or need its particular strengths (photorealism, legible in-image text).

---

## ⚠️ Before you start — 2 things

### 1. You need an OpenAI account with a paid API key

This is a **paid skill**. OpenAI charges per image. See pricing below.

### 2. You must complete Organization Verification for `gpt-image-2`

`gpt-image-2` is a verified-only model. Until you complete verification, every call will fail.

- Go to https://platform.openai.com/settings/organization/general
- Click **Verify Organization**
- Complete identity check
- Wait **up to 15 minutes** for the verification to activate across OpenAI's systems

Without this step, you'll see `"Organization must be verified"` errors.

---

## 💰 Pricing (what this costs)

| Size | Low | Medium | High |
|------|-----|--------|------|
| `1024x1024` | $0.006 | $0.053 | $0.211 |
| `1024x1536` / `1536x1024` | $0.005 | $0.041 | $0.165 |

Larger sizes (2K, 4K) scale proportionally.

**Tip from the course:** use `quality=medium` for posters with text — renders text more reliably than `high` and costs 4× less. Use `low` for drafts/tests.

**Budget recommendation:** put $5 on your OpenAI account to experiment. That's 25–900 images depending on quality.

---

## 🚀 Install — 3 steps

### Step 1 — Get your OpenAI API key

1. Go to https://platform.openai.com/api-keys
2. Click **Create new secret key**
3. Copy it (starts with `sk-…`) and save somewhere safe — you'll paste it in step 3

### Step 2 — Complete Organization Verification (see warning above)

### Step 3 — One prompt does everything

Paste this into Claude Code and **replace `YOUR_KEY_HERE` with your actual key from step 1**:

```
Install the gpt2-image skill from https://github.com/guyaga/10d10s-bonus-gpt2-image. My OpenAI API key is: YOUR_KEY_HERE. Please save this key as a permanent environment variable on my system (OPENAI_API_KEY) so it persists across all terminals and projects. Then run `npm install openai --prefix ~/.claude/skills/gpt2-image` to install the SDK. Finally, verify it works by generating a test image: a photorealistic beige coffee mug on a wooden table, save to test-mug.png.
```

Claude will:
1. Clone this repo into `~/.claude/skills/gpt2-image/`
2. Save your API key as a persistent env var (`setx` on Windows, `.zshrc`/`.bashrc` on macOS/Linux) — works in every project, forever
3. Install the OpenAI SDK
4. Generate a test coffee mug to confirm everything works

> **Why paste the key into the prompt?** Claude saves it as a permanent OS environment variable on your local machine only — the key never leaves your computer. After this one-time setup, the skill works in every project without ever re-pasting the key.

### (Optional) Manual setup for the terminal-inclined

If you'd rather set the env var yourself:

```bash
# macOS / Linux — add to ~/.zshrc or ~/.bashrc
export OPENAI_API_KEY=sk-your-key-here

# Windows PowerShell — persistent via setx
setx OPENAI_API_KEY "sk-your-key-here"
```

Then paste this shorter prompt into Claude Code:

```
Install the gpt2-image skill from https://github.com/guyaga/10d10s-bonus-gpt2-image and run `npm install openai --prefix ~/.claude/skills/gpt2-image` to install the SDK. Then verify by generating a test image of a coffee mug, save to test-mug.png.
```

---

## ✏️ Usage examples

### Generate an image from text

```bash
node ~/.claude/skills/gpt2-image/generate.mjs \
  --prompt "A photorealistic beige coffee mug on a wooden table, soft morning light" \
  --size 1024x1024 \
  --quality high \
  --output mug.png
```

Or — just ask Claude in a conversation:

> Generate a 1024×1024 image of a brutalist concrete stairwell with a single person in a red coat walking up. Use gpt2-image, quality high. Save to stairwell.png.

### Edit with reference images

Pass multiple reference images and the model composes them together:

```bash
node ~/.claude/skills/gpt2-image/generate.mjs \
  --prompt "Gift basket on white background labeled 'Relax & Unwind' with ribbon, containing all items in the references" \
  --ref body-lotion.png \
  --ref bath-bomb.png \
  --ref incense-kit.png \
  --ref soap.png \
  --output basket.png
```

### Masked inpainting

Replace a specific area of an image using an alpha-channel mask:

```bash
node ~/.claude/skills/gpt2-image/generate.mjs \
  --prompt "Add a flamingo floating in the pool" \
  --ref pool.png \
  --mask mask.png \
  --output pool-flamingo.png
```

---

## 🧭 When to use `gpt2-image` vs `nano-banano-pro`

| Need | Use |
|------|-----|
| Brand images, infographics with lots of text, transparent backgrounds | **nano-banano-pro** (Gemini 3 Pro) |
| OpenAI-style aesthetic, strong photorealism, mask-based inpainting | **gpt2-image** (this skill) |
| Text inside the image (headlines, labels) | Either works — `gpt2-image` at `quality=medium` tends to be more reliable for text |

You don't have to choose — install both and pick per task.

---

## 🔧 CLI reference

See [`SKILL.md`](SKILL.md) for the full flag list and prompting playbook.

Quick reference:

| Flag | Values | Default |
|------|--------|---------|
| `--prompt` | `"..."` | **required** |
| `--output` | file path | `output.png` |
| `--size` | `1024x1024`, `1024x1536`, `1536x1024`, `2048x2048`, `2560x1440`, up to `3840x2160` | `1024x1024` |
| `--quality` | `low`, `medium`, `high`, `auto` | `high` |
| `--format` | `png`, `jpeg`, `webp` | `png` |
| `--background` | `opaque`, `auto` (no transparent) | — |
| `--ref` | image path (repeatable) | — |
| `--mask` | PNG with alpha channel | — |
| `--n` | 1–4 | 1 |

---

## 🛠️ Troubleshooting

| Error | Fix |
|-------|-----|
| `Organization must be verified` | Complete verification at https://platform.openai.com/settings/organization/general and wait 15 min |
| `Connection error` on long prompts | Drop from `--quality high` to `--quality medium` and tighten the prompt — very dense instructions at high quality sometimes time out |
| `Cannot find module 'openai'` | `npm install openai --prefix ~/.claude/skills/gpt2-image` |
| `Invalid size` | Size must be: both edges multiple of 16, max edge 3840, ratio ≤ 3:1 |
| Mask has no effect | The mask PNG needs an alpha channel — transparent pixels = area to replace |

---

## 📚 Part of the 10 Days 10 Skills course

Full course: https://bestguy.ai/course/10-days-10-skills

This is a **bonus skill** — not part of the core 10-day curriculum. Unlocked for all enrolled students.

Other bonuses → https://bestguy.ai/course/hub → **Bonuses** tab.
