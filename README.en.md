<div align="center">

<br>

<img src="docs/logo.svg" width="64" alt="PoseWear">

# PoseWear

**Visual reference library & browser creative studio for drawing, photography, and AI image generation**

12 curated libraries · 5,700+ references · Bilingual Chinese & English prompts · Zero accounts, zero subscriptions.

[![Live demo](https://img.shields.io/badge/demo-posewear.pages.dev-ff2442?style=flat)](https://posewear.pages.dev/)
[![12 libraries](https://img.shields.io/badge/libraries-12%20%C2%B7%205%2C700%2B-111111?style=flat)](#twelve-libraries-at-a-glance)
[![GitHub release](https://img.shields.io/github/v/release/atuizz/posewear?style=flat&color=111111)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-111111?style=flat)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/atuizz/posewear?style=flat&color=111111)](https://github.com/atuizz/posewear/stargazers)

**[Live Site](https://posewear.pages.dev/)** · [Highlights](#highlights) · [Libraries](#twelve-libraries-at-a-glance) · [Generation Modes](#three-ways-to-generate) · [Run Locally](#run-locally) · [简体中文](README.md) · [日本語](README.ja.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Changelog](CHANGELOG.md)

<br>

<img src="docs/banner.jpg" alt="Portrait + pose + outfit = result" width="900">

<sub>Example generated from a PoseWear portrait, pose, and outfit. Source image rights belong to their respective creators; see Sources and licenses below.</sub>

</div>

> [!CAUTION]
> **Beware of impostors**: official access is only via [posewear.pages.dev](https://posewear.pages.dev/) and this repository — free, with no accounts and no paid plans. PoseWear has no Windows or Android app, and is never distributed as an exe/apk through any file-sharing service. Sites such as `posewear.cn` and `posewear.art` claiming to be official, offering exe/apk downloads, or asking you to sign in or pay are impersonators — do not download, sign in, pay, or enter an API key there.

---

## Highlights

### Infinite Spatial Canvas Studio · Semantic Wires, Sticky Notes & Try-On

<p align="center">
  <img src="docs/studio-en.jpg" alt="Infinite Spatial Canvas Studio with draggable reference cards, prompt-linked sticky notes, semantic wires, and output preview hub" width="900">
</p>

The static reference board is now a **true pan-and-zoom Infinite Spatial Canvas** — fusing a PureRef-style visual moodboard with a live multi-reference AI studio:

- **Smooth Pan & Cursor-Centered Zoom**: wheel zoom (`35%–240%`), drag-to-pan, one-key Fit to View (`0`), Auto-Arrange (`Tidy`), and full-bleed **Zen Focus Canvas** mode
- **Draggable & Resizable Spatial Cards**: dedicated sections for portraits, outfits, poses, **hairstyles, and scenes** (each supporting library picks and local drag-and-drop uploads); every card shows its send index (`1 / 2 / 3`) and angle, drags smoothly on an 8px snap grid, resizes from its corner handle, and offers a quick hover bar (replace / cycle angle / canvas mirror / remove)
- **Prompt-Linked Art-Direction Sticky Notes**: double-click empty canvas or click `+ Note` to jot lighting, framing, or mood notes — toggle `↳ Prompt` to inject them live into the AI prompt with an automatic flow connector
- **Semantic Bézier Wires & Live Output Hub**: subtle curved wires connect all references and linked notes into an aspect-ratio-accurate **Output Frame**; finished renders pin directly onto the canvas for side-by-side iteration and one-click **Use as original**
- **Studio Recipes & Multi-Ecosystem Export**: save reusable character/outfit/scene sets as named **Recipes** (with **Keep pose** character swaps & JSON backup); choose from **12 art styles**, **9 camera shots**, **negative prompts**, **Copy PNG to clipboard**, and one-click **Midjourney / SD·NovelAI / Structured JSON** prompt export

---

### Side-by-Side Reference Compare (2–4 Items) · 3-Tone Notan & Silhouette

<p align="center">
  <img src="docs/compare-en.jpg" alt="Side-by-side 4-item reference compare studio with synced composition grid, mirror, Notan, silhouette, and inline angles" width="900">
</p>

<p align="center">
  <img src="docs/lightbox-en.jpg" alt="Artist lightbox inspection studio with live line-art and depth split compare and composition grid" width="900">
</p>

Every pose comes paired with a **line sketch** and a **matching depth map** from the exact same camera angle. Flip any card in place, compare **2–4 references side by side** (from batch mode, floating dock, or `⌘K`), or inspect in the lightbox:

- **`Z` / Double-click**: 2× zoom with drag-to-pan for folds, hands, and perspective details
- **`H` Mirror & `G` Composition Grid**: check symmetry and proportions across rule-of-thirds and center-axis guides (synced across all cards in Compare Studio)
- **`B` Grayscale / 3-Tone Notan & Auto Color Palette**: cycle through Grayscale → 3-tone Notan value blocks → Off, plus auto-extracted 5-swatch real `#HEX` palettes (one click to copy)
- **`U` Silhouette Check**: pure inline SVG filter checks silhouette readability (works on hotlinked images with zero CORS issues, auto-inverted for depth maps)
- **`V` Split Compare**: drag a live curtain between line art and depth map from the same angle

---

<table>
  <tr>
    <td width="33.3%" valign="top">
      <img src="docs/home-en.jpg" alt="Outfit library with visual color swatch filters"><br>
      <b>Visual Color Swatches & Bilingual Prompts</b><br>
      <sub>Filter outfits by real color swatches; copying any card or set includes exact-angle public image links.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="docs/dark-en.jpg" alt="Dark mode gallery and floating workspace dock"><br>
      <b>Dark Canvas & Floating Workspace</b><br>
      <sub>Collect references without leaving the gallery, compare side by side, edit prompts, and generate on the spot.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="docs/mobile-en.jpg" alt="Mobile touch browsing and card flip"><br>
      <b>Built for Touch & Mobile</b><br>
      <sub>Flip poses, switch angles, assemble sets, and use the overflow-free compact studio cleanly down to 320px.</sub>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%" valign="top">
      <b>Fullscreen Gesture Drawing Studio</b><br>
      Launch a distraction-free timed practice session from your current filtered gallery—with <code>30s / 60s / 2m / 5m</code> timers, <code>5 / 10 / 20 / Endless</code> decks, optional chime, mirror / grid / 3-tone Notan / silhouette / depth-flip tools, and a clickable session recap sheet.
    </td>
    <td width="50%" valign="top">
      <b>Local History with Reference Traceability</b><br>
      Generated outputs stay in your browser’s IndexedDB with mode filters (Try-on / Generate), prompt/model search, clickable thumbnails of the exact references used inside the lightbox, single downloads, and batch ZIP export.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>Global Command Palette (⌘K) & Fast Picker</b><br>
      Press <code>⌘K</code> / <code>Ctrl+K</code> anywhere to jump across all 12 libraries, infinite canvas tools, Recipes, Compare Studio, Gesture Practice, or themes & languages; the picker adds category chips, Favorites-only filtering, and drag-and-drop uploads.
    </td>
    <td width="50%" valign="top">
      <b>5-Language UI & Zero-Account Privacy</b><br>
      Native UI switching across Simplified Chinese, English, Japanese, Vietnamese, and Turkish (independent from prompt language); favorites, recipes, canvas layout, and API keys stay strictly in your browser.
    </td>
  </tr>
</table>

---

## Twelve Libraries at a Glance

| Group | Libraries | Items | Highlights |
| :--- | :--- | :---: | :--- |
| **Movement** | Poses · Depth poses | `288` × 2 | Paired line sketches and depth maps, multiple angles, in-place card flip, side-by-side compare & split curtain |
| **People** | Portraits · Expressions · Hairstyles | `1,499` / `95` / `122` | CC0 fictional portraits, ICT-FaceKit expression intensity filters, multi-color hairstyle variants |
| **Wardrobe** | Outfits · Anime outfits · Historical dress | `1,407` / `1,760` / `57` | Visual color swatches & garment filters spanning contemporary, anime, and period outfits |
| **Setting** | Scenes · Lighting · Props · Furniture | `64` / `50` / `32` / `41` | Multi-angle environments, lighting setups, props, and furniture for full scene composition |

---

## Three Ways to Generate

| Mode | Best For | How It Works |
| :--- | :--- | :--- |
| **Cloud API Key** | Fastest setup, 2026 models & background queue | Connect OpenAI (`gpt-image-2.5-sunburst` by default, with `gpt-image-2.5-flare` and `gpt-image-2` also available), Gemini (`gemini-nano-banana-2.1` / `3.1`), Seedream `5.5 / 5.0`, or **6 custom relay presets** (OpenAI Images, xAI Grok, FLUX.2, Qwen-Image, Gemini Relay, Local Gateway) with Web Worker FIFO queuing. [Relay & queue guide →](docs/image-relays.md) |
| **Local Engine** | Full privacy & zero API cost | Connect **ComfyUI** or **stable-diffusion.cpp** (`sd-server`) running on your own machine—images never leave your device. Ships with img2img, **ControlNet Depth**, and **3-ref Qwen-Image-Edit** ComfyUI templates. [Setup guide →](docs/local-engines.md) |
| **AI Agent (MCP)** | Automated reference hunting in Codex / Claude | Ships a read-only stdio MCP server and reference-picking skill so your agent can search all 12 libraries, pick exact angles, and assemble briefs with image links. [MCP guide →](mcp/README.md) |

```sh
# Connect the MCP server (Codex example)
codex mcp add posewear -- node "$PWD/mcp/server.mjs"
```

> Then just ask: “Find a side-view sitting pose with a spring outfit — give me the prompt and reference links.”

---

## Run Locally

Requires **Node.js 22.12+** — no bundler, no database:

```sh
git clone https://github.com/atuizz/posewear.git
cd posewear
npm ci
npm start
```

Open `http://127.0.0.1:8787/`. Browsing, favorites, and copying require no account or API key; catalogs load from the public site on first open and images load on demand.

- **No accounts**: zero sign-ups, zero server-side tracking
- **Browser-local state**: favorites, recipes, canvas layout, settings, and API keys stay in `localStorage`; history stays in IndexedDB
- **Clean removal**: clearing site data removes all local data immediately

<details>
<summary><b>Keyboard Shortcuts</b></summary>

| Key | Action |
| :---: | :--- |
| `⌘K` / `Ctrl+K` | Open global Command Palette (libraries, search, Infinite Canvas, Recipes, Compare, Gesture Studio) |
| `/` | Focus search |
| `R` | Pick a random reference |
| `T` | Toggle light / dark theme (works in gallery & lightbox) |
| `L` | Switch reference description language (ZH / EN) |
| `1` – `9` | Jump across libraries |
| `←` `→` / `↑` `↓` | Lightbox: previous / next item, switch camera angle |
| `Z` / `H` / `G` / `B` / `U` / `V` | Lightbox / Compare: 2× zoom / mirror / grid / grayscale & 3-tone Notan / silhouette / depth compare |
| `0` / `Space` + drag | Infinite Canvas: fit to view / pan canvas (`Space` pauses/resumes Gesture Studio) |
| `F` / `A` / `C` / `S` | Lightbox: favorite / add to set / copy prompt / share link |
| `Esc` | Close lightbox, Compare, Recipes, Gesture Studio, Command Palette, or exit Zen Focus |

</details>

---

## Development & Tests

Pure static architecture: **vanilla JS + Python build + Cloudflare Pages** (no framework, no bundler). See [AGENTS.md](AGENTS.md) for asset setup, build steps, and deployment checks.

```sh
# Offline regression suite (14 suites — works cleanly from source with no asset archive)
npm run test:offline

# Full site regression suite (against local preview or staging build)
npm test
```

Current release **v1.6.0** (2026-12-03) · [Full changelog](CHANGELOG.md)

---

## Sources and Licenses

Code, UI copy, and build scripts are licensed under [MIT](LICENSE). Self-hosting, forking, packaging as a client, or commercial operation are all allowed — **with one condition: do not use the PoseWear name, do not impersonate the official project, and credit the source**.

Image rights are separate from the code license: some upstream galleries below restrict commercial use or redistribution. Clear rights with the original creators before any commercial use, at your own risk.

| Libraries | Source & License |
| :--- | :--- |
| Poses, depth poses, outfits, anime outfits | ギア / [@giaaibusi](https://x.com/giaaibusi) — contact the creator before commercial use or redistribution. [Sketches](https://ai-pose-gallery.pages.dev/) · [Depth](https://ai-pose-depth-gallery.pages.dev/) · [Outfits](https://ai-costume-gallery.pages.dev/) · [Anime outfits](https://ai-costume-anime-gallery.pages.dev/) |
| Portraits | Fictional AI portraits by @agi_aibusi (CC0); please avoid bulk unmodified reposts. [AI Portrait Gallery](https://ai-portrait-gallery.pages.dev/) |
| Hairstyles & selected anime outfits | たき AI / CharaDB — tags CC0, images hotlinked from source. [CharaDB](https://charadb-2fi.pages.dev/) |
| Expressions | WaveSpeed AI Emotion Gallery; head model ICT-FaceKit (© USC Institute for Creative Technologies, MIT) |
| Historical dress, scenes, lighting, props, furniture | Shisei / wquguru (CC0 1.0) |

<div align="center">

<br>

<sub>Inspired by <a href="https://github.com/wzc520pyfm/gen-ai-pose-image">gen-ai-pose-image</a> and <a href="https://github.com/paipiange/nvzhuang">nvzhuang</a> — thank you.</sub>

</div>
