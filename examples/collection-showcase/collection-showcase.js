/*!
 * Iskra Energy — Collection Showcase Switcher
 * Independent thumbnail switching per [data-showcase] section.
 *
 * How it works:
 * - Each .showcase initializes itself and only touches DOM inside its own section.
 * - Missing elements (title/sub/badge/image) are handled gracefully (no errors).
 * - Removing any text/image node in one block won't affect the others.
 */

(() => {
  "use strict";

  /**
   * Safely set element text if the element exists.
   * @param {Element|null} el
   * @param {string|null|undefined} value
   */
  function setText(el, value) {
    if (!el) return;
    if (value === null || value === undefined) return;
    el.textContent = String(value);
  }

  /**
   * Safely set image src + alt if the element exists.
   * @param {HTMLImageElement|null} img
   * @param {string|null|undefined} src
   * @param {string|null|undefined} alt
   */
  function setImg(img, src, alt) {
    if (!img) return;
    if (src) img.src = src;
    if (alt !== null && alt !== undefined) img.alt = String(alt);
  }

  /**
   * Apply CSS variables on stage (brightness, scale, shade, badge scale).
   * @param {HTMLElement|null} stage
   * @param {Object} vars
   */
  function setStageVars(stage, vars) {
    if (!stage) return;

    if (vars.imgBrightness) stage.style.setProperty("--img-brightness", String(vars.imgBrightness));
    if (vars.imgScale) stage.style.setProperty("--img-scale", String(vars.imgScale));
    if (vars.shadeOpacity) stage.style.setProperty("--shade-opacity", String(vars.shadeOpacity));
    if (vars.badgeScale) stage.style.setProperty("--badge-scale", String(vars.badgeScale));
  }

  /**
   * Read data- attributes from a thumbnail button.
   * @param {HTMLButtonElement} btn
   */
  function readThumbData(btn) {
    const d = btn.dataset;

    // Prefer the main stage image from data-main; fallback to thumbnail <img src>
    const thumbImg = btn.querySelector("img");
    const main = d.main || (thumbImg ? thumbImg.getAttribute("src") : "");

    return {
      main,
      title: d.title,
      sub: d.sub,
      accent: d.accent,
      label: d.label,
      badge: d.badge,
      badgeScale: d.badgeScale,
      imgBrightness: d.imgBrightness,
      imgScale: d.imgScale,
      shadeOpacity: d.shade,
      objectPosition: d.objectPosition,
      stageClass: d.stageClass,
      hideText: d.hideText === "1" || d.hideText === "true",
      // For accessibility
      ariaLabel:
        btn.getAttribute("aria-label") ||
        (thumbImg ? thumbImg.getAttribute("alt") : "") ||
        d.label ||
        d.title ||
        "thumbnail"
    };
  }

  /**
   * Show/hide stage text container safely.
   * @param {HTMLElement|null} stageTitle
   * @param {boolean} hidden
   */
  function toggleStageText(stageTitle, hidden) {
    if (!stageTitle) return;
    stageTitle.style.display = hidden ? "none" : "";
  }

  /**
   * Activate a specific thumb within a section.
   * @param {HTMLElement} section
   * @param {HTMLButtonElement} btn
   */
  function activateThumb(section, btn) {
    const stage = section.querySelector(".showcaseStage");
    const stageImg = section.querySelector("[data-stage-img]");
    const stageTitle = section.querySelector("[data-stage-title]");
    const stageAccent = section.querySelector("[data-stage-accent]");
    const stageSub = section.querySelector("[data-stage-sub]");
    const stageLabel = section.querySelector(".stageLabel");
    const stageBadge = section.querySelector("[data-stage-badge]");
    const stageTitleWrap = section.querySelector(".stageTitle");

    // Update active state (scoped)
    const allBtns = section.querySelectorAll(".thumbBtn");
    allBtns.forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    // Read data and update stage
    const data = readThumbData(btn);

    // Stage image: fade swap (quick + safe)
    if (stageImg && data.main) {
      stageImg.style.opacity = "0";
      requestAnimationFrame(() => {
        setImg(stageImg, data.main, "");
        stageImg.style.opacity = "";
      });
    }

    // Optional object-position per thumb (e.g., shift a subject to bottom-right)
    if (stageImg) {
      stageImg.style.objectPosition = data.objectPosition ? String(data.objectPosition) : "";
    }

    // Optional per-thumb stage class (fully scoped to this showcase)
    if (stage) {
      const prev = stage.dataset.activeClass;
      if (prev) stage.classList.remove(prev);
      if (data.stageClass) {
        stage.classList.add(String(data.stageClass));
        stage.dataset.activeClass = String(data.stageClass);
      } else {
        delete stage.dataset.activeClass;
      }
    }

    // Text / label / accent / sub
    if (stageTitle) setText(stageTitle, data.title);
    if (stageAccent) setText(stageAccent, data.accent);
    if (stageSub) setText(stageSub, data.sub);
    if (stageLabel) setText(stageLabel, data.label);

    // Hide text if requested
    toggleStageText(stageTitleWrap, data.hideText);

    // Badge (optional)
    if (stageBadge) {
      if (data.badge) {
        stageBadge.style.opacity = "";
        setImg(stageBadge, data.badge, stageBadge.alt || "Product render");
      } else {
        stageBadge.style.opacity = "0";
      }
    }

    // CSS vars (optional)
    setStageVars(stage, {
      imgBrightness: data.imgBrightness,
      imgScale: data.imgScale,
      shadeOpacity: data.shadeOpacity,
      badgeScale: data.badgeScale
    });

    // Optional: reflect aria-label on stage for screen readers
    if (stage && !stage.getAttribute("aria-label")) {
      stage.setAttribute("aria-label", data.ariaLabel);
    }
  }

  /**
   * Initialize one showcase section.
   * @param {HTMLElement} section
   */
  function initShowcase(section) {
    const btns = Array.from(section.querySelectorAll(".thumbBtn"));
    if (!btns.length) return;

    // A11y defaults
    btns.forEach((btn, idx) => {
      btn.setAttribute("type", "button");
      btn.setAttribute("tabindex", "0");
      btn.setAttribute("aria-pressed", btn.classList.contains("is-active") ? "true" : "false");
      if (!btn.getAttribute("aria-label")) {
        const d = readThumbData(btn);
        btn.setAttribute("aria-label", d.ariaLabel || `thumbnail ${idx + 1}`);
      }
    });

    // Click switching (scoped)
    btns.forEach((btn) => {
      btn.addEventListener("click", () => activateThumb(section, btn));
    });

    // Keyboard switching: Enter / Space on focused thumb
    section.addEventListener("keydown", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.classList.contains("thumbBtn")) return;

      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activateThumb(section, /** @type {HTMLButtonElement} */ (target));
      }
    });

    // Ensure initial state is applied from the currently active thumb, or first one
    const active = section.querySelector(".thumbBtn.is-active") || btns[0];
    activateThumb(section, /** @type {HTMLButtonElement} */ (active));
  }

  function boot() {
    const showcases = Array.from(document.querySelectorAll("[data-showcase]"));
    showcases.forEach(initShowcase);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
/* ===========================
   Mobile swipe (Pointer Events)
   Paste at the END of collection-showcase.js
   =========================== */
(function () {
  const SWIPE_THRESHOLD = 50; // px
  const AXIS_LOCK = 10;       // px

  function initSwipeForShowcase(showcase) {
    const stage = showcase.querySelector('.showcaseStage');
    const thumbs = Array.from(showcase.querySelectorAll('.thumbBtn'));
    if (!stage || thumbs.length < 2) return;

    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dy = 0;
    let locked = false;
    let horizontal = false;
    let pointerId = null;

    const activeIndex = () => Math.max(0, thumbs.findIndex(b => b.classList.contains('is-active')));
    const go = (dir) => {
      const i = activeIndex();
      const next = (i + dir + thumbs.length) % thumbs.length;
      thumbs[next].click();
      // подтягиваем активную миниатюру в зону видимости
      thumbs[next].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    };

    stage.addEventListener('pointerdown', (e) => {
      // только палец/перо (мышь можно тоже включить, но на телефоне это не нужно)
      if (e.pointerType === 'mouse') return;

      pointerId = e.pointerId;
      stage.setPointerCapture(pointerId);

      startX = e.clientX;
      startY = e.clientY;
      dx = 0; dy = 0;
      locked = false;
      horizontal = false;
    });

    stage.addEventListener('pointermove', (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;

      dx = e.clientX - startX;
      dy = e.clientY - startY;

      if (!locked) {
        if (Math.abs(dx) > AXIS_LOCK || Math.abs(dy) > AXIS_LOCK) {
          locked = true;
          horizontal = Math.abs(dx) > Math.abs(dy);
        }
      }

      // Если свайп горизонтальный — запрещаем скролл страницы
      if (locked && horizontal) {
        e.preventDefault();
      }
    }, { passive: false });

    stage.addEventListener('pointerup', (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;

      // отпуск
      stage.releasePointerCapture(pointerId);
      pointerId = null;

      if (!locked || !horizontal) return;

      if (dx <= -SWIPE_THRESHOLD) go(+1); // влево -> след
      if (dx >=  SWIPE_THRESHOLD) go(-1); // вправо -> пред
    });

    stage.addEventListener('pointercancel', () => {
      pointerId = null;
    });
  }

  function boot() {
    document.querySelectorAll('section.showcase').forEach(initSwipeForShowcase);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
