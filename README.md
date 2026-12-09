<div align="center">

# KŌRA — Crafted Cold Clouds & Botanical Brews

**An interactive, 60fps-first beverage showcase built with pure HTML5, CSS3, Vanilla ES Modules, and Node.js 18+.**  
Zero frameworks. Zero build steps. Zero external runtime dependencies.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-kora--drinks.vercel.app-0E0E12?style=for-the-badge&logo=vercel&logoColor=white)](https://kora-drinks.vercel.app)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-1E623D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Vanilla JS](https://img.shields.io/badge/Vanilla%20JS-ES%20Modules-C81D46?style=for-the-badge&logo=javascript&logoColor=white)](#architecture)
[![License: MIT](https://img.shields.io/badge/License-MIT-3D247A?style=for-the-badge)](#license)

[Explore Live Site](https://kora-drinks.vercel.app) · [Features](#features) · [Signature Menu](#signature-menu) · [Motion Architecture](#motion--performance-engineering) · [Run Locally](#getting-started)

<br>

<img src="docs/preview-desktop.jpg" alt="KŌRA interactive hero showcase displaying Strawberry Bliss with floating ingredients and glass drink customizer" width="100%">

</div>

---

## Overview

**KŌRA** is a bespoke, interactive cold-bar storefront designed around physical tactile motion, atmospheric colour transitions, and real-time drink customization. Every layer—from the radial backdrop crossfade and oversized character-animated display typography to the depth-blurred floating botanicals and curved cart-flight animation—is engineered in native browser APIs without third-party UI or animation libraries.

---

## Features

### 1. Cinematic Flavour Stage
- **Synchronized Multi-Layer Transitions**: Switching drinks coordinates a dual-layer radial background crossfade, ghosted title lift + staggered letter entrance, rotational cup exit, smooth overshoot cup entrance, and radial ingredient burst on the exact interaction beat.
- **Multi-Input Navigation**: Switch seamlessly via **mouse drag**, **touch swipe**, **stage arrow buttons**, **keyboard arrows** (`←` / `→`), or the **bottom thumbnail rail**.
- **Depth-Layered Floating Ingredients**: Individual transparent WebP botanicals and toppings orbit each cup at distinct `z`-depths, bob gently on independent sine timelines, and track cursor parallax via a damped `requestAnimationFrame` loop.

### 2. Glass Drink Customizer & Mobile Bottom Sheet
- Configure **Size** (`Small 12 oz`, `Medium 16 oz`, `Large 22 oz`), **Milk Base** (`Regular`, `Oat`, `Almond`), **Sweetness** (`0%`–`100%`), **Ice Level** (`Less`, `Normal`, `Extra`), and multi-select **Add-ons** (`Boba`, `Cream`, `Extra Espresso`) with instant tabular price recalculation.
- **Adaptive Mobile Ergonomics**: On viewports `<= 900px`, the glass customizer converts into a swipe-down dismissible bottom sheet paired with a scroll-aware sticky action dock.

### 3. Shopping Bag & Demo Checkout
- **Parabolic Cup-to-Bag Flight**: Adding a drink launches a cloned cup along a quadratic Bézier arc directly into the header bag badge.
- **Full Bag Management**: Merges identical configurations, supports live quantity steppers (`−` / `+`) and item removal, persists state in `localStorage`, and includes an interactive simulated ticket checkout (`#KR-XXX`).

### 4. Filterable Menu, Brand Story & Monumental Footer
- **Category-Filtered Menu**: Filter across `All`, `Fruit Clouds`, `Tea Ceremonies`, and `Espresso Bar`, or click **Preview in Hero** on any card to jump directly to that flavour on the main stage.
- **Scroll-Triggered Editorial Story**: Three craft chapters animate word-by-word via `IntersectionObserver` alongside cold-aeration metrics.
- **Container-Query Footer**: Monumental `KŌRA` wordmark sized via `cqi` units so it remains centered and framed within its hairline borders across mobile and ultrawide screens.

---

## Signature Menu

| Flavour | Category | Base Price | Calories | Caffeine | Tasting Notes |
| --- | --- | ---: | ---: | ---: | --- |
| **Strawberry Bliss** | Fruit Clouds | `$6.80` | 210 kcal | 0 mg | Wild Strawberry, Sweet Cream, Mint |
| **Mango Splash** | Fruit Clouds | `$6.95` | 225 kcal | 0 mg | Alphonso Mango, Coconut Cream, Garden Mint |
| **Blueberry Chill** | Fruit Clouds | `$7.10` | 195 kcal | 0 mg | Wild Blueberry, Butterfly Pea, Glacial Ice |
| **Matcha Cloud** | Tea Ceremonies | `$7.40` | 170 kcal | 72 mg | Uji Matcha, Ceremonial Leaf, Sea Salt Cloud |
| **Caramel Latte** | Espresso Bar | `$6.60` | 240 kcal | 140 mg | Salted Caramel, Single-Origin Roast, Cold Foam |
| **Chocolate Mocha** | Espresso Bar | `$7.20` | 255 kcal | 145 mg | Belgian Dark Cacao, Espresso Crema, Cocoa Frost |

<details>
<summary><strong>Customizer Pricing Modifiers</strong></summary>

- **Size**: Small `12 oz` (`-$0.60`) · Medium `16 oz` (`+$0.00`) · Large `22 oz` (`+$0.90`)
- **Milk Base**: Regular (`+$0.00`) · Oat (`+$0.65`) · Almond (`+$0.65`)
- **Sweetness**: `0%` · `25%` · `50%` · `75%` · `100%` (`+$0.00`)
- **Ice Level**: Less · Normal · Extra (`+$0.00`)
- **Add-ons**: Boba (`+$0.95`) · Cream (`+$0.75`) · Extra Espresso (`+$1.25`)

</details>

---

## Motion & Performance Engineering

- **Interruptible Web Animations API (`Element.animate`)**: Rapid arrow clicks or mid-flight drag releases read `getComputedStyle(el).transform` and hand off smoothly from the cup's exact live coordinates without snapping or locking input.
- **Zero Transform Collisions**: Each floating ingredient separates **mouse parallax** (`.ingredient-node`), **burst entrance/exit** (`.ingredient-burst`), and **continuous float** (`.ingredient-float`) into nested compositor layers.
- **Compositor-Friendly Shadows**: Ground shadow is rendered on a dedicated `.cup-shadow` layer instead of expensive per-frame `filter: drop-shadow()` re-rasterization on moving images.
- **Pre-Decoded GPU Textures**: All 6 drink WebPs and 12 transparent ingredient WebPs are pre-warmed with `img.decode()` at startup to eliminate first-switch frame drops.
- **Adaptive Reduced Motion**: Automatically honors `prefers-reduced-motion: reduce` and low-spec device heuristics (`<= 2` CPU cores or `<= 2` GB memory), with an explicit **Motion** toggle in the header.

---

## Controls

| Input | Action |
| --- | --- |
| **Arrow Buttons** (`‹` / `›`) | Switch to previous / next flavour |
| **Mouse Drag / Touch Swipe** | Scrub cup horizontally and release past threshold to switch |
| **Keyboard `←` / `→`** | Cycle flavours |
| **Keyboard `Esc`** | Close active cart drawer or mobile customizer sheet |
| **Thumbnail Rail** | Jump directly to any of the six flavours |

---

## Project Structure

```text
kora-drinks/
├── index.html              # Semantic page structure, customizer & cart drawer
├── vercel.json             # Static deployment config for Vercel
├── package.json            # Node.js 18+ scripts & ESM config
├── server.js               # Zero-dependency local static HTTP server
├── README.md
├── css/
│   └── style.css           # Design tokens, responsive layouts & animations
├── js/
│   ├── data.js             # Single source of truth for flavours, themes & coordinates
│   └── app.js              # Interactive stage, parallax, customizer & cart state
├── docs/
│   └── preview-desktop.jpg # README showcase preview
└── assets/
    └── images/
        ├── drinks/         # 6 normalized transparent WebP cup renders (760×1020)
        └── ingredients/    # 12 transparent WebP ingredient cutouts
```

---

## Getting Started

### Prerequisites
- **Node.js 18+** (for the local static development server)

### Run Locally

```bash
git clone https://github.com/shashikanttripathi580/kora-drinks.git
cd kora-drinks
npm start
```

Open **`http://127.0.0.1:3000`** in your browser. For auto-restarting during edits:

```bash
npm run dev
```

### Deployment

Configured for instant static deployment on **Vercel** via [vercel.json](vercel.json) (`framework: null`, `outputDirectory: "."`). Pushing to `main` automatically updates [kora-drinks.vercel.app](https://kora-drinks.vercel.app).

---

## Originality & License

All branding, copy, photography assets, and source code in this repository are original and created specifically for the KŌRA concept. Released under the [MIT License](package.json).
