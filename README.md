# KŌRA — Crafted Cold Clouds & Botanical Brews

An original, interactive, cinematic drinks web experience built with **HTML5, CSS3, Vanilla JavaScript, and Node.js 18+**. No frameworks, no paid APIs, and zero external runtime dependencies.

## Features

- **Immersive Flavour Hero**: Full-screen radial backdrop transitions, oversized animated display typography behind the cup, and smooth overshoot cup entrances/rotational exits.
- **Six Signature Flavours**:
  - Strawberry Bliss
  - Mango Splash
  - Blueberry Chill
  - Matcha Cloud
  - Caramel Latte
  - Chocolate Mocha
- **Multi-Input Flavour Switching**: Mouse drag, touch swipe, left/right stage arrows, keyboard arrow keys, and thumbnail selector rail.
- **Depth-Layered Floating Ingredients**: Transparent WebP botanicals and toppings that burst outward on flavour change, float gently, and react to mouse parallax.
- **Glass Drink Customizer**: Configure Size (Small, Medium, Large), Milk (Regular, Oat, Almond), Sweetness (0%–100%), Ice (Less, Normal, Extra), and Add-ons (Boba, Cream, Extra Espresso) with instant price updates. Adapts into a swipeable bottom sheet on mobile.
- **Shopping Cart & Flying Cup Animation**: Adding a cup launches a parabolic flying cup animation toward the bag icon, opens the cart drawer, supports quantity steppers and removal, persists state in `localStorage`, and includes a simulated demo checkout.
- **Filterable Menu & Brand Story**: Category-filtered drinks grid and scroll-triggered chapter word animations.
- **Adaptive Performance**: Automatically respects `prefers-reduced-motion` and lower-spec hardware heuristics, with a manual `Motion` toggle in the header.

## Project Structure

```text
kora-drinks/
├── index.html
├── package.json
├── server.js
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── data.js
│   └── app.js
└── assets/
    └── images/
        ├── drinks/
        └── ingredients/
```

## Running Locally

Requires **Node.js 18+**:

```bash
npm start
```

Then open `http://127.0.0.1:3000` in your browser.
