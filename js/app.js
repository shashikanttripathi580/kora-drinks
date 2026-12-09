import {
  FLAVOURS,
  CUSTOMIZER_OPTIONS,
  MENU_CATEGORIES,
  BRAND_STORY_CHAPTERS,
} from './data.js';

const STORAGE_KEY = 'kora_cart_v1';

const state = {
  flavourIndex: 0,
  isTransitioning: false,
  activeMenuCategory: 'All',
  reducedMotion: false,
  customizer: {
    size: 'medium',
    milk: 'regular',
    sweetness: '50',
    ice: 'normal',
    addons: new Set(),
  },
  cart: [],
};

// Cached DOM References
const dom = {
  body: document.body,
  metaTheme: document.getElementById('meta-theme-color'),
  header: document.getElementById('site-header'),
  motionToggle: document.getElementById('motion-toggle'),

  hero: document.getElementById('hero'),
  heroBgCurrent: document.getElementById('hero-bg-current'),
  heroBgNext: document.getElementById('hero-bg-next'),
  heroGlow: document.getElementById('hero-glow'),
  heroTitle: document.getElementById('hero-flavour-title'),
  heroInfo: document.getElementById('hero-info'),
  heroCategory: document.getElementById('hero-category'),
  heroSpecs: document.getElementById('hero-specs'),
  heroTagline: document.getElementById('hero-tagline'),
  heroDescription: document.getElementById('hero-description'),
  heroNotes: document.getElementById('hero-notes'),
  heroPrice: document.getElementById('hero-price'),
  heroQuickAdd: document.getElementById('hero-quick-add'),

  heroStage: document.getElementById('hero-stage'),
  cupViewport: document.getElementById('cup-viewport'),
  cupShadow: document.getElementById('cup-shadow'),
  ingredientsLayer: document.getElementById('ingredients-layer'),
  prevBtn: document.getElementById('prev-flavour'),
  nextBtn: document.getElementById('next-flavour'),
  flavourThumbs: document.getElementById('flavour-thumbs'),

  customizerPanel: document.getElementById('customizer-panel'),
  customizerBackdrop: document.getElementById('customizer-backdrop'),
  customizerDrinkName: document.getElementById('customizer-drink-name'),
  customizerTotalPrice: document.getElementById('customizer-total-price'),
  customizerClose: document.getElementById('customizer-close'),
  sheetHandleBar: document.getElementById('sheet-handle-bar'),
  addToCartBtn: document.getElementById('add-to-cart-btn'),

  optSize: document.getElementById('opt-size'),
  optMilk: document.getElementById('opt-milk'),
  optSweetness: document.getElementById('opt-sweetness'),
  optIce: document.getElementById('opt-ice'),
  optAddons: document.getElementById('opt-addons'),
  valSize: document.getElementById('val-size'),
  valMilk: document.getElementById('val-milk'),
  valSweetness: document.getElementById('val-sweetness'),
  valIce: document.getElementById('val-ice'),
  valAddons: document.getElementById('val-addons'),

  mobileDock: document.getElementById('mobile-dock'),
  mobileCustomizerOpen: document.getElementById('mobile-customizer-open'),
  mobileDockCustomize: document.getElementById('mobile-dock-customize'),
  mobileDockSummary: document.getElementById('mobile-dock-summary'),
  mobileDockPrice: document.getElementById('mobile-dock-price'),
  mobileDockAdd: document.getElementById('mobile-dock-add'),

  menuFilters: document.getElementById('menu-filters'),
  menuGrid: document.getElementById('menu-grid'),
  storyChapters: document.getElementById('story-chapters'),

  cartTrigger: document.getElementById('cart-trigger'),
  cartBadge: document.getElementById('cart-badge'),
  cartDrawer: document.getElementById('cart-drawer'),
  cartBackdrop: document.getElementById('cart-backdrop'),
  cartClose: document.getElementById('cart-close'),
  cartCountTitle: document.getElementById('cart-count-title'),
  cartItems: document.getElementById('cart-items'),
  cartFooter: document.getElementById('cart-footer'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  cartTotal: document.getElementById('cart-total'),
  demoCheckoutBtn: document.getElementById('demo-checkout-btn'),
  checkoutSuccess: document.getElementById('checkout-success'),
  successTicket: document.getElementById('success-ticket'),
  checkoutDoneBtn: document.getElementById('checkout-done-btn'),

  flyLayer: document.getElementById('fly-layer'),
};

const formatMoney = (amount) => `$${Math.max(0, amount).toFixed(2)}`;
const isMobileViewport = () => window.innerWidth <= 900;
const getCurrentFlavour = () => FLAVOURS[state.flavourIndex];

/* ==========================================================================
   Reduced Motion & Device Capability Detection
   ========================================================================== */

function initMotionPreference() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const veryLowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  const veryLowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
  setReducedMotion(prefersReduced || veryLowCores || veryLowMemory);

  dom.motionToggle.addEventListener('click', () => {
    setReducedMotion(!state.reducedMotion);
  });
}

function setReducedMotion(enabled) {
  state.reducedMotion = Boolean(enabled);
  dom.body.classList.toggle('reduced-motion', state.reducedMotion);
  dom.motionToggle.setAttribute('aria-pressed', String(state.reducedMotion));
  if (state.reducedMotion) {
    dom.ingredientsLayer.style.setProperty('--px', '0');
    dom.ingredientsLayer.style.setProperty('--py', '0');
  }
}

/* ==========================================================================
   Theme Application & Background Crossfade
   ========================================================================== */

function applyThemeVars(el, theme) {
  el.style.setProperty('--bg-primary', theme.bgPrimary);
  el.style.setProperty('--bg-secondary', theme.bgSecondary);
  el.style.setProperty('--bg-glow', theme.bgGlow);
  el.style.setProperty('--title-color', theme.titleColor);
  el.style.setProperty('--title-stroke', theme.titleStroke);
  el.style.setProperty('--accent', theme.accent);
  el.style.setProperty('--accent-strong', theme.accentStrong);
  el.style.setProperty('--text-primary', theme.textPrimary);
  el.style.setProperty('--text-muted', theme.textMuted);
  el.style.setProperty('--pill-bg', theme.pillBg);
  el.style.setProperty('--card-tint', theme.cardTint);
}

const bgLayers = [dom.heroBgCurrent, dom.heroBgNext];
let activeBgIdx = 0;

function transitionTheme(theme, immediate = false) {
  applyThemeVars(document.documentElement, theme);
  if (dom.metaTheme) {
    dom.metaTheme.setAttribute('content', theme.bgPrimary);
  }

  const grad = `radial-gradient(circle at 50% 42%, ${theme.bgPrimary} 0%, ${theme.bgSecondary} 86%)`;

  if (immediate || state.reducedMotion) {
    bgLayers[0].style.background = grad;
    bgLayers[0].style.zIndex = '1';
    bgLayers[0].style.opacity = '1';
    bgLayers[1].style.zIndex = '0';
    bgLayers[1].style.opacity = '0';
    activeBgIdx = 0;
    return;
  }

  const prevLayer = bgLayers[activeBgIdx];
  const nextIdx = 1 - activeBgIdx;
  const nextLayer = bgLayers[nextIdx];
  activeBgIdx = nextIdx;

  nextLayer.style.transition = 'none';
  nextLayer.style.background = grad;
  nextLayer.style.opacity = '0';
  nextLayer.style.zIndex = '2';
  prevLayer.style.zIndex = '1';

  void nextLayer.offsetWidth;

  nextLayer.style.transition = 'opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
  nextLayer.style.opacity = '1';
}

/* ==========================================================================
   Hero Typography Letter Animation & Copy Sync
   ========================================================================== */

function renderAnimatedTitle(text, animateLeave = false) {
  const backdrop = dom.heroTitle.parentElement;

  if (animateLeave && !state.reducedMotion && backdrop) {
    const oldGhosts = backdrop.querySelectorAll('.flavour-display-title-ghost');
    oldGhosts.forEach((g) => g.remove());

    const ghost = dom.heroTitle.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.classList.add('flavour-display-title-ghost');
    backdrop.appendChild(ghost);

    const anim = ghost.animate(
      [
        { opacity: 1, transform: 'translate3d(0, -6%, 0) scale(1)' },
        { opacity: 0, transform: 'translate3d(0, -14%, 0) scale(0.96)' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => ghost.remove();
  }

  dom.heroTitle.innerHTML = '';
  const words = text.split(' ');
  let charCounter = 0;

  words.forEach((word) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'title-word';
    for (const ch of word) {
      const charSpan = document.createElement('span');
      charSpan.className = 'title-char';
      charSpan.textContent = ch;
      charSpan.style.setProperty('--char-i', String(charCounter++));
      wordSpan.appendChild(charSpan);
    }
    dom.heroTitle.appendChild(wordSpan);
  });
}

function updateHeroCopy(flavour, animate = true) {
  dom.heroCategory.textContent = flavour.category;
  dom.heroSpecs.textContent = `${flavour.calories} kcal · ${flavour.caffeine} caffeine`;
  dom.heroTagline.textContent = flavour.tagline;
  dom.heroDescription.textContent = flavour.description;
  dom.customizerDrinkName.textContent = flavour.name;

  dom.heroNotes.innerHTML = '';
  flavour.notes.forEach((note) => {
    const chip = document.createElement('span');
    chip.className = 'note-chip';
    chip.textContent = note;
    dom.heroNotes.appendChild(chip);
  });

  if (animate && !state.reducedMotion) {
    dom.heroInfo.classList.remove('is-updating');
    void dom.heroInfo.offsetWidth;
    dom.heroInfo.classList.add('is-updating');
  }
}

/* ==========================================================================
   Floating Ingredients Burst & Mouse Parallax
   ========================================================================== */

function positionIngredientNodes() {
  const mobile = isMobileViewport();
  const nodes = dom.ingredientsLayer.querySelectorAll('.ingredient-node');
  nodes.forEach((node) => {
    const x = mobile ? node.dataset.mx : node.dataset.x;
    const y = mobile ? node.dataset.my : node.dataset.y;
    const size = mobile ? node.dataset.msize : node.dataset.size;
    node.style.setProperty('--tx', `${x}vw`);
    node.style.setProperty('--ty', `${y}vh`);
    node.style.setProperty('--ing-size', `${size}px`);
  });
}

function renderIngredients(flavour, burst = true) {
  const previousNodes = Array.from(
    dom.ingredientsLayer.querySelectorAll('.ingredient-node:not(.is-exiting)')
  );
  previousNodes.forEach((node) => {
    node.classList.add('is-exiting');
    const burstEl = node.querySelector('.ingredient-burst');
    if (burstEl && !state.reducedMotion) {
      const anim = burstEl.animate(
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          { opacity: 0, transform: 'translate3d(calc(var(--tx) * 0.25), calc(var(--ty) * 0.25), 0) scale(0.55)' },
        ],
        { duration: 280, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      );
      anim.onfinish = () => node.remove();
    } else {
      node.remove();
    }
  });

  const mobile = isMobileViewport();
  const fragment = document.createDocumentFragment();
  const newBurstTargets = [];

  flavour.ingredients.forEach((ing, idx) => {
    const node = document.createElement('div');
    node.className = 'ingredient-node';
    node.dataset.x = String(ing.x);
    node.dataset.y = String(ing.y);
    node.dataset.mx = String(ing.mx);
    node.dataset.my = String(ing.my);
    node.dataset.size = String(ing.size);
    node.dataset.msize = String(ing.msize);

    const tx = mobile ? ing.mx : ing.x;
    const ty = mobile ? ing.my : ing.y;
    node.style.setProperty('--tx', `${tx}vw`);
    node.style.setProperty('--ty', `${ty}vh`);
    node.style.setProperty('--ing-size', `${mobile ? ing.msize : ing.size}px`);
    node.style.setProperty('--depth', String(ing.depth));

    const burstBox = document.createElement('div');
    burstBox.className = 'ingredient-burst';

    const floater = document.createElement('div');
    floater.className = 'ingredient-float';
    floater.style.setProperty('--float-dur', `${ing.floatDuration}s`);
    floater.style.setProperty('--float-delay', `${ing.floatDelay}s`);

    const img = document.createElement('img');
    img.className = 'ingredient-img';
    img.src = ing.src;
    img.alt = '';
    img.draggable = false;
    img.style.setProperty('--rot', `${ing.rotate}deg`);
    img.style.setProperty('--ing-blur', `${ing.blur}px`);

    floater.appendChild(img);
    burstBox.appendChild(floater);
    node.appendChild(burstBox);
    fragment.appendChild(node);

    newBurstTargets.push({ burstBox, tx, ty, delay: idx * 32 });
  });

  dom.ingredientsLayer.appendChild(fragment);

  if (burst && !state.reducedMotion) {
    newBurstTargets.forEach(({ burstBox, tx, ty, delay }) => {
      const anim = burstBox.animate(
        [
          {
            opacity: 0,
            transform: `translate3d(${-tx * 0.8}vw, ${-ty * 0.8}vh, 0) scale(0.28)`,
          },
          {
            opacity: 1,
            transform: `translate3d(${tx * 0.05}vw, ${ty * 0.05}vh, 0) scale(1.06)`,
            offset: 0.72,
          },
          {
            opacity: 1,
            transform: 'translate3d(0, 0, 0) scale(1)',
          },
        ],
        {
          duration: 660,
          delay,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
        }
      );
      anim.onfinish = () => anim.cancel();
    });
  }
}

function initParallax() {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  const tick = () => {
    if (state.reducedMotion || isMobileViewport()) {
      rafId = null;
      return;
    }

    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    dom.ingredientsLayer.style.setProperty('--px', currentX.toFixed(4));
    dom.ingredientsLayer.style.setProperty('--py', currentY.toFixed(4));

    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (state.reducedMotion || isMobileViewport() || e.pointerType === 'touch') return;
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   Cup Transitions & Thumbnails
   ========================================================================== */

function preloadFlavourImages() {
  const seen = new Set();
  const warm = (src) => {
    if (seen.has(src)) return;
    seen.add(src);
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  };

  FLAVOURS.forEach((f) => {
    warm(f.image);
    f.ingredients.forEach((ing) => warm(ing.src));
  });
}

function renderThumbnails() {
  dom.flavourThumbs.innerHTML = '';
  FLAVOURS.forEach((flavour, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'thumb-pill';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(index === state.flavourIndex));
    btn.dataset.index = String(index);

    const avatar = document.createElement('span');
    avatar.className = 'thumb-avatar';
    avatar.style.background = `linear-gradient(135deg, ${flavour.theme.bgPrimary}, ${flavour.theme.bgSecondary})`;

    const img = document.createElement('img');
    img.src = flavour.image;
    img.alt = '';
    img.loading = 'lazy';
    avatar.appendChild(img);

    const label = document.createElement('span');
    label.className = 'thumb-label';
    label.textContent = flavour.shortName;

    btn.appendChild(avatar);
    btn.appendChild(label);
    btn.addEventListener('click', () => {
      if (index === state.flavourIndex) return;
      const dir = index > state.flavourIndex ? 1 : -1;
      switchFlavour(index, dir);
    });

    dom.flavourThumbs.appendChild(btn);
  });
}

function updateActiveThumb() {
  const buttons = dom.flavourThumbs.querySelectorAll('.thumb-pill');
  buttons.forEach((btn, idx) => {
    const active = idx === state.flavourIndex;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
    if (active && isMobileViewport()) {
      btn.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
  });
}

function switchCupVisual(flavour, direction) {
  const forward = direction >= 0;
  const prevCup = dom.cupViewport.querySelector('.cup-current');

  if (prevCup) {
    prevCup.classList.remove('cup-current');
    const startTransform = getComputedStyle(prevCup).transform;
    const baseTransform = startTransform && startTransform !== 'none' ? startTransform : 'translate3d(0, 0, 0)';
    prevCup.getAnimations().forEach((a) => a.cancel());
    prevCup.style.transform = '';
    prevCup.style.transition = '';

    if (state.reducedMotion) {
      const anim = prevCup.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        easing: 'ease',
        fill: 'forwards',
      });
      anim.onfinish = () => prevCup.remove();
    } else {
      const exitX = forward ? -230 : 230;
      const exitRot = forward ? -20 : 20;
      const anim = prevCup.animate(
        [
          { opacity: 1, transform: baseTransform },
          { opacity: 0, transform: `translate3d(${exitX}px, 28px, 0) rotate(${exitRot}deg) scale(0.8)` },
        ],
        {
          duration: 420,
          easing: 'cubic-bezier(0.32, 0, 0.67, 0)',
          fill: 'forwards',
        }
      );
      anim.onfinish = () => prevCup.remove();
    }
  }

  const nextCup = document.createElement('img');
  nextCup.src = flavour.image;
  nextCup.alt = `${flavour.name} iced drink`;
  nextCup.draggable = false;
  nextCup.className = 'cup-image cup-current';
  dom.cupViewport.appendChild(nextCup);

  if (state.reducedMotion) {
    const anim = nextCup.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 200,
      easing: 'ease',
      fill: 'both',
    });
    anim.onfinish = () => anim.cancel();
  } else {
    const enterX = forward ? 250 : -250;
    const enterRot = forward ? 15 : -15;
    const overX = forward ? -10 : 10;
    const overRot = forward ? -1.8 : 1.8;

    const anim = nextCup.animate(
      [
        {
          opacity: 0,
          transform: `translate3d(${enterX}px, 24px, 0) rotate(${enterRot}deg) scale(0.84)`,
        },
        {
          opacity: 1,
          transform: `translate3d(${overX}px, -4px, 0) rotate(${overRot}deg) scale(1.02)`,
          offset: 0.68,
        },
        {
          opacity: 1,
          transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
        },
      ],
      {
        duration: 620,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both',
      }
    );
    anim.onfinish = () => anim.cancel();
  }
}

function switchFlavour(targetIndex, direction = 1) {
  const normalized = (targetIndex + FLAVOURS.length) % FLAVOURS.length;
  if (normalized === state.flavourIndex) return;

  state.flavourIndex = normalized;
  const flavour = getCurrentFlavour();

  transitionTheme(flavour.theme, false);
  switchCupVisual(flavour, direction);
  renderAnimatedTitle(flavour.displayTitle, true);
  renderIngredients(flavour, true);
  updateHeroCopy(flavour, true);
  updateActiveThumb();
  updatePricesUI();
}

/* ==========================================================================
   Drag, Touch Swipe, Arrows & Keyboard Controls
   ========================================================================== */

function initStageControls() {
  dom.prevBtn.addEventListener('click', () => switchFlavour(state.flavourIndex - 1, -1));
  dom.nextBtn.addEventListener('click', () => switchFlavour(state.flavourIndex + 1, 1));

  window.addEventListener('keydown', (e) => {
    if (dom.cartDrawer.classList.contains('is-open')) {
      if (e.key === 'Escape') closeCartDrawer();
      return;
    }
    if (dom.customizerPanel.classList.contains('is-open') && e.key === 'Escape') {
      closeMobileCustomizer();
      return;
    }
    if (e.key === 'ArrowRight') {
      switchFlavour(state.flavourIndex + 1, 1);
    } else if (e.key === 'ArrowLeft') {
      switchFlavour(state.flavourIndex - 1, -1);
    }
  });

  // Pointer drag / swipe on cup stage
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let deltaX = 0;
  let isHorizontalSwipe = false;

  dom.heroStage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    deltaX = 0;
    isHorizontalSwipe = false;
    dom.heroStage.classList.add('is-dragging');
    dom.heroStage.setPointerCapture(pointerId);
  });

  dom.heroStage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!isHorizontalSwipe && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      isHorizontalSwipe = true;
    }
    if (!isHorizontalSwipe) return;

    deltaX = dx;
    const currentCup = dom.cupViewport.querySelector('.cup-current');
    if (currentCup && !state.reducedMotion) {
      currentCup.getAnimations().forEach((a) => a.cancel());
      const clamped = Math.max(-160, Math.min(160, dx));
      currentCup.style.transform = `translate3d(${clamped * 0.52}px, 0, 0) rotate(${clamped * 0.055}deg)`;
    }
  });

  const endDrag = (e) => {
    if (e.pointerId !== pointerId) return;
    dom.heroStage.classList.remove('is-dragging');
    try {
      dom.heroStage.releasePointerCapture(pointerId);
    } catch (_) {
      // Ignore if capture already released
    }
    pointerId = null;

    const currentCup = dom.cupViewport.querySelector('.cup-current');
    if (Math.abs(deltaX) > 54) {
      if (deltaX < 0) {
        switchFlavour(state.flavourIndex + 1, 1);
      } else {
        switchFlavour(state.flavourIndex - 1, -1);
      }
    } else if (currentCup && currentCup.style.transform) {
      const from = currentCup.style.transform;
      currentCup.style.transform = '';
      currentCup.animate(
        [{ transform: from }, { transform: 'translate3d(0, 0, 0) rotate(0deg)' }],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
    deltaX = 0;
    isHorizontalSwipe = false;
  };

  dom.heroStage.addEventListener('pointerup', endDrag);
  dom.heroStage.addEventListener('pointercancel', endDrag);
}

/* ==========================================================================
   Drink Customizer & Mobile Bottom Sheet
   ========================================================================== */

function computeCustomizedUnitPrice(flavour = getCurrentFlavour(), custom = state.customizer) {
  const sizeObj = CUSTOMIZER_OPTIONS.size.find((s) => s.id === custom.size) || CUSTOMIZER_OPTIONS.size[1];
  const milkObj = CUSTOMIZER_OPTIONS.milk.find((m) => m.id === custom.milk) || CUSTOMIZER_OPTIONS.milk[0];
  let addonsTotal = 0;
  custom.addons.forEach((addonId) => {
    const addonObj = CUSTOMIZER_OPTIONS.addons.find((a) => a.id === addonId);
    if (addonObj) addonsTotal += addonObj.price;
  });
  return Math.max(0.5, flavour.basePrice + sizeObj.delta + milkObj.delta + addonsTotal);
}

function updatePricesUI() {
  const total = computeCustomizedUnitPrice();
  const formatted = formatMoney(total);
  dom.heroPrice.textContent = formatted;
  dom.customizerTotalPrice.textContent = formatted;
  dom.mobileDockPrice.textContent = formatted;

  const sizeObj = CUSTOMIZER_OPTIONS.size.find((s) => s.id === state.customizer.size);
  const milkObj = CUSTOMIZER_OPTIONS.milk.find((m) => m.id === state.customizer.milk);
  const iceObj = CUSTOMIZER_OPTIONS.ice.find((i) => i.id === state.customizer.ice);

  dom.valSize.textContent = `${sizeObj.label} · ${sizeObj.volume}`;
  dom.valMilk.textContent = milkObj.label;
  dom.valSweetness.textContent = `${state.customizer.sweetness}%`;
  dom.valIce.textContent = iceObj.label;

  if (state.customizer.addons.size === 0) {
    dom.valAddons.textContent = 'None';
  } else {
    const names = Array.from(state.customizer.addons).map((id) => {
      const found = CUSTOMIZER_OPTIONS.addons.find((a) => a.id === id);
      return found ? found.label : id;
    });
    dom.valAddons.textContent = names.join(', ');
  }

  dom.mobileDockSummary.textContent = `${sizeObj.label} · ${milkObj.label} · ${state.customizer.sweetness}%`;
}

function buildOptionButtons(container, items, groupKey, isMulti = false) {
  container.innerHTML = '';
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'opt-btn';
    btn.dataset.value = item.id;
    btn.setAttribute('role', isMulti ? 'checkbox' : 'radio');

    const titleSpan = document.createElement('span');
    titleSpan.textContent = item.label;
    btn.appendChild(titleSpan);

    let subText = '';
    if (item.volume) {
      const deltaLabel = item.delta === 0 ? '' : item.delta > 0 ? ` +${formatMoney(item.delta)}` : ` -${formatMoney(Math.abs(item.delta))}`;
      subText = `${item.volume}${deltaLabel}`;
    } else if (typeof item.delta === 'number' && item.delta > 0) {
      subText = `+${formatMoney(item.delta)}`;
    } else if (typeof item.price === 'number') {
      subText = `+${formatMoney(item.price)}`;
    }

    if (subText) {
      const sub = document.createElement('span');
      sub.className = 'opt-sub';
      sub.textContent = subText;
      btn.appendChild(sub);
    }

    btn.addEventListener('click', () => {
      if (isMulti) {
        if (state.customizer.addons.has(item.id)) {
          state.customizer.addons.delete(item.id);
        } else {
          state.customizer.addons.add(item.id);
        }
      } else {
        state.customizer[groupKey] = item.id;
      }
      syncCustomizerActiveStates();
      updatePricesUI();
    });

    container.appendChild(btn);
  });
}

function syncCustomizerActiveStates() {
  const syncGroup = (container, currentVal, isMulti = false) => {
    container.querySelectorAll('.opt-btn').forEach((btn) => {
      const active = isMulti ? state.customizer.addons.has(btn.dataset.value) : btn.dataset.value === currentVal;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  };

  syncGroup(dom.optSize, state.customizer.size);
  syncGroup(dom.optMilk, state.customizer.milk);
  syncGroup(dom.optSweetness, state.customizer.sweetness);
  syncGroup(dom.optIce, state.customizer.ice);
  syncGroup(dom.optAddons, null, true);
}

function initCustomizer() {
  buildOptionButtons(dom.optSize, CUSTOMIZER_OPTIONS.size, 'size');
  buildOptionButtons(dom.optMilk, CUSTOMIZER_OPTIONS.milk, 'milk');
  buildOptionButtons(dom.optSweetness, CUSTOMIZER_OPTIONS.sweetness, 'sweetness');
  buildOptionButtons(dom.optIce, CUSTOMIZER_OPTIONS.ice, 'ice');
  buildOptionButtons(dom.optAddons, CUSTOMIZER_OPTIONS.addons, 'addons', true);

  syncCustomizerActiveStates();
  updatePricesUI();

  // Mobile Bottom Sheet controls
  dom.mobileCustomizerOpen.addEventListener('click', openMobileCustomizer);
  dom.mobileDockCustomize.addEventListener('click', openMobileCustomizer);
  dom.customizerClose.addEventListener('click', closeMobileCustomizer);
  dom.customizerBackdrop.addEventListener('click', closeMobileCustomizer);

  // Swipe-down to dismiss bottom sheet
  let sheetStartY = 0;
  let sheetDeltaY = 0;
  dom.sheetHandleBar.addEventListener('pointerdown', (e) => {
    sheetStartY = e.clientY;
    sheetDeltaY = 0;
    dom.sheetHandleBar.setPointerCapture(e.pointerId);
    dom.customizerPanel.style.transition = 'none';
  });

  dom.sheetHandleBar.addEventListener('pointermove', (e) => {
    if (!sheetStartY) return;
    const dy = Math.max(0, e.clientY - sheetStartY);
    sheetDeltaY = dy;
    dom.customizerPanel.style.transform = `translateY(${dy}px)`;
  });

  const endSheetDrag = () => {
    if (!sheetStartY) return;
    sheetStartY = 0;
    dom.customizerPanel.style.transition = '';
    dom.customizerPanel.style.transform = '';
    if (sheetDeltaY > 90) {
      closeMobileCustomizer();
    }
    sheetDeltaY = 0;
  };
  dom.sheetHandleBar.addEventListener('pointerup', endSheetDrag);
  dom.sheetHandleBar.addEventListener('pointercancel', endSheetDrag);
}

function openMobileCustomizer() {
  dom.customizerPanel.classList.add('is-open');
  dom.customizerBackdrop.classList.add('is-open');
  dom.body.classList.add('sheet-open');
}

function closeMobileCustomizer() {
  dom.customizerPanel.classList.remove('is-open');
  dom.customizerBackdrop.classList.remove('is-open');
  dom.body.classList.remove('sheet-open');
}

/* ==========================================================================
   Shopping Cart & Flying Cup Animation
   ========================================================================== */

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) state.cart = parsed;
    }
  } catch (_) {
    state.cart = [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch (_) {
    // Ignore storage quota errors
  }
}

function buildConfigSignature(flavourId, opts) {
  const addons = [...opts.addons].sort().join(',');
  return `${flavourId}|${opts.size}|${opts.milk}|${opts.sweetness}|${opts.ice}|${addons}`;
}

function describeOptions(opts) {
  const sizeLabel = CUSTOMIZER_OPTIONS.size.find((s) => s.id === opts.size)?.label || opts.size;
  const milkLabel = CUSTOMIZER_OPTIONS.milk.find((m) => m.id === opts.milk)?.label || opts.milk;
  const iceLabel = CUSTOMIZER_OPTIONS.ice.find((i) => i.id === opts.ice)?.label || opts.ice;
  const addonLabels = opts.addons
    .map((id) => CUSTOMIZER_OPTIONS.addons.find((a) => a.id === id)?.label)
    .filter(Boolean);

  const parts = [`${sizeLabel}`, `${milkLabel} milk`, `${opts.sweetness}% sweet`, `${iceLabel} ice`];
  if (addonLabels.length) {
    parts.push(`+ ${addonLabels.join(', ')}`);
  }
  return parts.join(' · ');
}

function addDrinkToCart(flavour, useCurrentCustomization = true, sourceImageEl = null) {
  const opts = useCurrentCustomization
    ? {
        size: state.customizer.size,
        milk: state.customizer.milk,
        sweetness: state.customizer.sweetness,
        ice: state.customizer.ice,
        addons: Array.from(state.customizer.addons),
      }
    : {
        size: 'medium',
        milk: 'regular',
        sweetness: '50',
        ice: 'normal',
        addons: [],
      };

  const unitPrice = useCurrentCustomization
    ? computeCustomizedUnitPrice(flavour)
    : flavour.basePrice;

  const signature = buildConfigSignature(flavour.id, opts);
  const existing = state.cart.find((item) => item.signature === signature);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      signature,
      flavourId: flavour.id,
      name: flavour.name,
      image: flavour.image,
      cardTint: flavour.theme.cardTint,
      options: opts,
      unitPrice,
      qty: 1,
    });
  }

  saveCart();
  renderCart();

  // Hide checkout success if previously shown
  dom.checkoutSuccess.hidden = true;

  if (dom.customizerPanel.classList.contains('is-open')) {
    closeMobileCustomizer();
  }

  const cupEl = sourceImageEl || dom.cupViewport.querySelector('.cup-current');
  animateCupToCart(cupEl, flavour.image, () => {
    pulseCartBadge();
    openCartDrawer();
  });
}

function animateCupToCart(sourceEl, imgSrc, onLand) {
  const targetRect = dom.cartTrigger.getBoundingClientRect();
  if (!sourceEl || state.reducedMotion) {
    onLand();
    return;
  }

  const srcRect = sourceEl.getBoundingClientRect();
  const clone = document.createElement('img');
  clone.src = imgSrc;
  clone.alt = '';
  clone.className = 'flying-cup';
  clone.style.left = `${srcRect.left}px`;
  clone.style.top = `${srcRect.top}px`;
  clone.style.width = `${srcRect.width}px`;
  clone.style.height = `${srcRect.height}px`;
  dom.flyLayer.appendChild(clone);

  const startCx = srcRect.left + srcRect.width / 2;
  const startCy = srcRect.top + srcRect.height / 2;
  const endCx = targetRect.left + targetRect.width / 2;
  const endCy = targetRect.top + targetRect.height / 2;

  const ctrlX = (startCx + endCx) / 2 + 40;
  const ctrlY = Math.min(startCy, endCy) - 110;

  const duration = 560;
  const startTime = performance.now();

  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    const ease = 1 - Math.pow(1 - t, 3);
    const inv = 1 - ease;

    const x = inv * inv * startCx + 2 * inv * ease * ctrlX + ease * ease * endCx;
    const y = inv * inv * startCy + 2 * inv * ease * ctrlY + ease * ease * endCy;

    const scale = 1 - ease * 0.84;
    const rotate = ease * 18;
    const opacity = t > 0.82 ? Math.max(0, 1 - (t - 0.82) / 0.18) : 1;

    clone.style.transform = `translate3d(${x - startCx}px, ${y - startCy}px, 0) scale(${scale}) rotate(${rotate}deg)`;
    clone.style.opacity = String(opacity);

    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      clone.remove();
      onLand();
    }
  };

  requestAnimationFrame(step);
}

function pulseCartBadge() {
  dom.cartTrigger.classList.remove('is-bumping');
  void dom.cartTrigger.offsetWidth;
  dom.cartTrigger.classList.add('is-bumping');
}

function renderCart() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  dom.cartBadge.textContent = String(totalQty);
  dom.cartCountTitle.textContent = String(totalQty);
  dom.cartSubtotal.textContent = formatMoney(subtotal);
  dom.cartTotal.textContent = formatMoney(subtotal);
  dom.demoCheckoutBtn.disabled = state.cart.length === 0;

  dom.cartItems.innerHTML = '';

  if (state.cart.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'cart-empty';
    empty.innerHTML = `
      <h3>Your tray is empty</h3>
      <p>Customize a cold cloud in the hero or add any signature pour from the menu.</p>
    `;
    dom.cartItems.appendChild(empty);
    return;
  }

  state.cart.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const thumb = document.createElement('div');
    thumb.className = 'cart-item-thumb';
    thumb.style.background = item.cardTint;
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.name;
    thumb.appendChild(img);

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const head = document.createElement('div');
    head.className = 'cart-item-head';
    const nameEl = document.createElement('span');
    nameEl.className = 'cart-item-name';
    nameEl.textContent = item.name;
    const priceEl = document.createElement('span');
    priceEl.className = 'cart-item-price';
    priceEl.textContent = formatMoney(item.unitPrice * item.qty);
    head.appendChild(nameEl);
    head.appendChild(priceEl);

    const meta = document.createElement('p');
    meta.className = 'cart-item-meta';
    meta.textContent = describeOptions(item.options);

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const stepper = document.createElement('div');
    stepper.className = 'qty-stepper';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'qty-btn';
    decBtn.setAttribute('aria-label', `Decrease quantity of ${item.name}`);
    decBtn.textContent = '−';
    decBtn.addEventListener('click', () => updateCartQty(item.id, -1));

    const qtyVal = document.createElement('span');
    qtyVal.className = 'qty-val';
    qtyVal.textContent = String(item.qty);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'qty-btn';
    incBtn.setAttribute('aria-label', `Increase quantity of ${item.name}`);
    incBtn.textContent = '+';
    incBtn.addEventListener('click', () => updateCartQty(item.id, 1));

    stepper.appendChild(decBtn);
    stepper.appendChild(qtyVal);
    stepper.appendChild(incBtn);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => removeCartItem(item.id));

    controls.appendChild(stepper);
    controls.appendChild(removeBtn);

    info.appendChild(head);
    info.appendChild(meta);
    info.appendChild(controls);

    row.appendChild(thumb);
    row.appendChild(info);
    dom.cartItems.appendChild(row);
  });
}

function updateCartQty(itemId, delta) {
  const idx = state.cart.findIndex((i) => i.id === itemId);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  saveCart();
  renderCart();
}

function removeCartItem(itemId) {
  state.cart = state.cart.filter((i) => i.id !== itemId);
  saveCart();
  renderCart();
}

function openCartDrawer() {
  dom.cartDrawer.classList.add('is-open');
  dom.cartBackdrop.classList.add('is-open');
  dom.cartDrawer.setAttribute('aria-hidden', 'false');
  dom.cartTrigger.setAttribute('aria-expanded', 'true');
  dom.body.classList.add('drawer-open');
}

function closeCartDrawer() {
  dom.cartDrawer.classList.remove('is-open');
  dom.cartBackdrop.classList.remove('is-open');
  dom.cartDrawer.setAttribute('aria-hidden', 'true');
  dom.cartTrigger.setAttribute('aria-expanded', 'false');
  dom.body.classList.remove('drawer-open');
}

function initCartControls() {
  loadCart();
  renderCart();

  dom.cartTrigger.addEventListener('click', openCartDrawer);
  dom.cartClose.addEventListener('click', closeCartDrawer);
  dom.cartBackdrop.addEventListener('click', closeCartDrawer);

  dom.addToCartBtn.addEventListener('click', () => addDrinkToCart(getCurrentFlavour(), true));
  dom.heroQuickAdd.addEventListener('click', () => addDrinkToCart(getCurrentFlavour(), true));
  dom.mobileDockAdd.addEventListener('click', () => addDrinkToCart(getCurrentFlavour(), true));

  dom.demoCheckoutBtn.addEventListener('click', () => {
    if (state.cart.length === 0) return;
    const ticketNo = Math.floor(100 + Math.random() * 899);
    dom.successTicket.textContent = `TICKET #KR-${ticketNo}`;
    state.cart = [];
    saveCart();
    renderCart();
    dom.checkoutSuccess.hidden = false;
  });

  dom.checkoutDoneBtn.addEventListener('click', () => {
    dom.checkoutSuccess.hidden = true;
    closeCartDrawer();
  });
}

/* ==========================================================================
   Filterable Drinks Menu & Brand Story
   ========================================================================== */

function renderMenuFilters() {
  dom.menuFilters.innerHTML = '';
  MENU_CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-tab ${cat === state.activeMenuCategory ? 'is-active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(cat === state.activeMenuCategory));
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      state.activeMenuCategory = cat;
      renderMenuFilters();
      renderMenuGrid();
    });
    dom.menuFilters.appendChild(btn);
  });
}

function renderMenuGrid() {
  dom.menuGrid.innerHTML = '';
  const filtered =
    state.activeMenuCategory === 'All'
      ? FLAVOURS
      : FLAVOURS.filter((f) => f.category === state.activeMenuCategory);

  filtered.forEach((flavour) => {
    const card = document.createElement('article');
    card.className = 'menu-card';

    const visual = document.createElement('div');
    visual.className = 'menu-card-visual';
    visual.style.background = `radial-gradient(circle at 50% 45%, ${flavour.theme.bgPrimary}, ${flavour.theme.bgSecondary})`;

    const tag = document.createElement('span');
    tag.className = 'menu-card-tag';
    tag.textContent = flavour.category;

    const img = document.createElement('img');
    img.src = flavour.image;
    img.alt = flavour.name;
    img.loading = 'lazy';

    visual.appendChild(tag);
    visual.appendChild(img);

    const body = document.createElement('div');
    body.className = 'menu-card-body';

    const top = document.createElement('div');
    top.className = 'menu-card-top';
    const title = document.createElement('h3');
    title.className = 'menu-card-title';
    title.textContent = flavour.name;
    const price = document.createElement('span');
    price.className = 'menu-card-price';
    price.textContent = formatMoney(flavour.basePrice);
    top.appendChild(title);
    top.appendChild(price);

    const desc = document.createElement('p');
    desc.className = 'menu-card-desc';
    desc.textContent = flavour.description;

    const actions = document.createElement('div');
    actions.className = 'menu-card-actions';

    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'btn-card-preview';
    previewBtn.textContent = 'Preview in Hero';
    previewBtn.addEventListener('click', () => {
      const idx = FLAVOURS.findIndex((f) => f.id === flavour.id);
      if (idx !== -1 && idx !== state.flavourIndex) {
        const dir = idx > state.flavourIndex ? 1 : -1;
        switchFlavour(idx, dir);
      }
      dom.hero.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth' });
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn-card-add';
    addBtn.textContent = '+ Add';
    addBtn.addEventListener('click', () => addDrinkToCart(flavour, false, img));

    actions.appendChild(previewBtn);
    actions.appendChild(addBtn);

    body.appendChild(top);
    body.appendChild(desc);
    body.appendChild(actions);

    card.appendChild(visual);
    card.appendChild(body);
    dom.menuGrid.appendChild(card);
  });
}

function renderStoryChapters() {
  dom.storyChapters.innerHTML = '';
  BRAND_STORY_CHAPTERS.forEach((chapter) => {
    const article = document.createElement('article');
    article.className = 'story-chapter reveal-on-scroll';

    const eyebrow = document.createElement('span');
    eyebrow.className = 'chapter-eyebrow';
    eyebrow.textContent = chapter.eyebrow;

    const heading = document.createElement('h3');
    heading.className = 'chapter-heading';
    const words = chapter.heading.split(' ');
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'chapter-word';
      span.textContent = word;
      span.style.setProperty('--word-i', String(i));
      heading.appendChild(span);
      if (i < words.length - 1) {
        heading.appendChild(document.createTextNode(' '));
      }
    });

    const body = document.createElement('p');
    body.className = 'chapter-body';
    body.textContent = chapter.body;

    article.appendChild(eyebrow);
    article.appendChild(heading);
    article.appendChild(body);
    dom.storyChapters.appendChild(article);
  });
}

function initScrollObservers() {
  const targets = Array.from(document.querySelectorAll('.reveal-on-scroll'));
  if (!('IntersectionObserver' in window) || state.reducedMotion) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealIfInOrAboveView = () => {
    const cutoff = window.innerHeight * 1.05;
    targets.forEach((el) => {
      if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < cutoff) {
        el.classList.add('is-visible');
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
  revealIfInOrAboveView();
  window.addEventListener('hashchange', () => setTimeout(revealIfInOrAboveView, 120));

  window.addEventListener(
    'scroll',
    () => {
      dom.header.classList.toggle('is-scrolled', window.scrollY > 24);
      if (dom.mobileDock) {
        const hideDock = window.scrollY > dom.hero.offsetHeight * 0.72;
        dom.mobileDock.classList.toggle('is-hidden', hideDock);
      }
      revealIfInOrAboveView();
    },
    { passive: true }
  );
}

/* ==========================================================================
   Bootstrap Application
   ========================================================================== */

function init() {
  initMotionPreference();

  const initialFlavour = getCurrentFlavour();
  transitionTheme(initialFlavour.theme, true);
  renderAnimatedTitle(initialFlavour.displayTitle, false);
  renderIngredients(initialFlavour, true);
  updateHeroCopy(initialFlavour, false);

  renderThumbnails();
  updateActiveThumb();
  initStageControls();
  initParallax();
  initCustomizer();
  initCartControls();
  renderMenuFilters();
  renderMenuGrid();
  renderStoryChapters();
  initScrollObservers();
  preloadFlavourImages();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(positionIngredientNodes, 100);
  });
}

init();
