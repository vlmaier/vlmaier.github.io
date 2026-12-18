/* ==========================================================================
   Vladas Maier — V1 Obsidian Schematic Interactive Engine
   - Desktop cursor physics AND Touch / Scroll-Focus mobile parity:
     * Touch devices automatically activate cards in the viewport focus band
       (exploding Steam Deck layers, 84% -> 100% counter, Heart of Thorns zoom,
       Taski octopus float, and orbiting specular rim reflection)
     * Touch drag & tap interaction on cards
     * Keyboard-accessible 3D cylinder slogan replay (Enter / Space / Click)
   ========================================================================== */
(function () {
  "use strict";

  const DRUM_STEPS = [
    "write code",
    "read code",
    "talk to machines"
  ];

  let drumTimers = [];
  let drumStep = 0;

  function clearDrumTimers() {
    drumTimers.forEach((t) => clearTimeout(t));
    drumTimers = [];
  }

  function measurePhraseWidths() {
    const rotor = document.getElementById("drumRotor");
    if (rotor) {
      const faces = Array.from(rotor.querySelectorAll(".drum-face"));
      if (faces.length === DRUM_STEPS.length) {
        const widths = faces.map((f) => Math.ceil(f.offsetWidth));
        if (widths.every((w) => w > 10)) return widths;
      }
    }
    const measurer = document.getElementById("drumMeasurer");
    if (!measurer) return DRUM_STEPS.map((s) => s.length * 24);
    return DRUM_STEPS.map((phrase) => {
      measurer.textContent = phrase;
      return Math.ceil(measurer.getBoundingClientRect().width);
    });
  }

  function updateDrumTrail(activeStep, struckMask) {
    const trail = document.getElementById("drumTrail");
    if (!trail) return;
    trail.innerHTML = DRUM_STEPS.map((word, i) => {
      const cls = struckMask[i]
        ? "trail-struck"
        : i === activeStep
        ? "trail-active"
        : "trail-pending";
      const span = `<span class="trail-item ${cls}" data-text="${word}"></span>`;
      return i < DRUM_STEPS.length - 1
        ? `${span}<span class="trail-arrow data-label" data-text="\u2192" aria-hidden="true"></span>`
        : span;
    }).join("");
  }

  function layoutDrumGeometry(stepIndex) {
    const slot = document.getElementById("drumSlot");
    const rotor = document.getElementById("drumRotor");
    if (!slot || !rotor) return;

    const faces = Array.from(rotor.querySelectorAll(".drum-face"));
    const radius = Math.max(14, Math.round(slot.getBoundingClientRect().height / 2));
    const widths = measurePhraseWidths();

    faces.forEach((f, i) => {
      f.style.transform = `rotateX(${-i * 90}deg) translateZ(${radius}px)`;
    });
    slot.style.width = `${widths[stepIndex]}px`;
    rotor.style.transform = `translateZ(${-radius}px) rotateX(${stepIndex * 90}deg)`;
  }

  function playDrumSequence() {
    clearDrumTimers();
    const slot = document.getElementById("drumSlot");
    const rotor = document.getElementById("drumRotor");
    if (!slot || !rotor) return;

    const faces = Array.from(rotor.querySelectorAll(".drum-face"));
    const radius = Math.max(14, Math.round(slot.getBoundingClientRect().height / 2));
    const widths = measurePhraseWidths();
    const struck = DRUM_STEPS.map(() => false);

    faces.forEach((f, i) => {
      f.classList.remove("is-struck");
      f.style.transform = `rotateX(${-i * 90}deg) translateZ(${radius}px)`;
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const last = DRUM_STEPS.length - 1;
      drumStep = last;
      slot.style.width = `${widths[last]}px`;
      rotor.style.transform = `translateZ(${-radius}px) rotateX(${last * 90}deg)`;
      updateDrumTrail(last, [true, true, false]);
      return;
    }

    drumStep = 0;
    rotor.style.transition = "none";
    slot.style.transition = "none";
    slot.style.width = `${widths[0]}px`;
    rotor.style.transform = `translateZ(${-radius}px) rotateX(0deg)`;
    updateDrumTrail(0, struck);
    void rotor.offsetWidth;

    rotor.style.transition = "transform 0.54s cubic-bezier(0.22, 1, 0.36, 1)";
    slot.style.transition = "width 0.46s cubic-bezier(0.16, 1, 0.3, 1)";

    let delay = 420;
    for (let step = 0; step < DRUM_STEPS.length - 1; step++) {
      drumTimers.push(
        setTimeout(() => {
          if (faces[step]) faces[step].classList.add("is-struck");
          struck[step] = true;
          updateDrumTrail(step, struck);
        }, delay)
      );

      drumTimers.push(
        setTimeout(() => {
          const next = step + 1;
          drumStep = next;
          const rNow = Math.max(14, Math.round(slot.getBoundingClientRect().height / 2));
          const wNow = measurePhraseWidths();
          slot.style.width = `${wNow[next]}px`;
          rotor.style.transform = `translateZ(${-rNow}px) rotateX(${next * 90}deg)`;
          updateDrumTrail(next, struck);
        }, delay + 240)
      );

      delay += 800;
    }
  }

  window.playDrumSequence = playDrumSequence;

  window.addEventListener("resize", () => {
    layoutDrumGeometry(drumStep);
    resizeCanvases();
  });

  // =========================================================================
  // 60FPS PHYSICS + MOBILE TOUCH / SCROLL-VIEWPORT PARITY ENGINE
  // =========================================================================
  const pointer = { x: 500, y: 300, tx: 500, ty: 300, hasMouse: false, touchActive: false };
  const cardSprings = new WeakMap();
  let deckPctValue = 84;

  window.addEventListener("mousemove", (e) => {
    pointer.hasMouse = true;
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
  }, { passive: true });

  window.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches[0]) {
      pointer.touchActive = true;
      pointer.tx = e.touches[0].clientX;
      pointer.ty = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) {
      pointer.touchActive = true;
      pointer.tx = e.touches[0].clientX;
      pointer.ty = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener("touchend", () => {
    pointer.touchActive = false;
  }, { passive: true });

  function resizeCanvases() {
    const dpr = window.devicePixelRatio || 1;
    ["canvasThornsDust", "canvasAudio"].forEach((id) => {
      const c = document.getElementById(id);
      if (c) {
        c.width = Math.max(1, Math.floor(c.clientWidth * dpr));
        c.height = Math.max(1, Math.floor(c.clientHeight * dpr));
      }
    });
  }

  function bindAccessibleReplay(el) {
    if (!el) return;
    el.addEventListener("click", playDrumSequence);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        playDrumSequence();
      }
    });
  }

  function initInteractiveStage() {
    const slot = document.getElementById("drumSlot");
    const trail = document.getElementById("drumTrail");
    if (slot) {
      bindAccessibleReplay(slot);
      bindAccessibleReplay(trail);

      // Start immediately without blocking on slow mobile network font timeouts;
      // re-measure cleanly once webfonts finish loading.
      let started = false;
      const startOnce = () => {
        if (started) return;
        started = true;
        playDrumSequence();
      };
      if (document.fonts && document.fonts.ready) {
        const fallbackTimer = setTimeout(startOnce, 250);
        document.fonts.ready.then(() => {
          clearTimeout(fallbackTimer);
          if (!started) startOnce();
          else layoutDrumGeometry(drumStep);
        });
      } else {
        setTimeout(startOnce, 60);
      }
    }

    const panels = Array.from(document.querySelectorAll(".kinetic-panel"));
    if (panels.length === 0) return;

    const deckCard = document.getElementById("cardNextUnlock");
    const deckPctEl = document.getElementById("deckPctText");
    const isCoarsePointer = () => window.matchMedia("(hover: none), (pointer: coarse)").matches;

    // Allow tapping any card on touch devices to toggle its active highlight immediately too
    let tappedPanel = null;
    panels.forEach((panel) => {
      panel.addEventListener("click", (e) => {
        if (!isCoarsePointer()) return;
        if (e.target.closest("a, button")) return;
        tappedPanel = tappedPanel === panel ? null : panel;
      });
    });

    resizeCanvases();

    const motes = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0005,
      vy: -0.0004 - Math.random() * 0.0007,
      r: 0.7 + Math.random() * 1.1,
      rose: Math.random() > 0.5
    }));

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bootTimestamp = performance.now();
    let time = 0;

    function tick() {
      const dpr = window.devicePixelRatio || 1;
      const touchMode = isCoarsePointer() && !pointer.hasMouse;
      const touchReady = (performance.now() - bootTimestamp) > 650;
      const vh = window.innerHeight || 800;
      time += 0.028;
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;

      // On touch/mobile devices without a cursor, activate cards cleanly as they enter the viewport focus band
      let bestTouchPanel = null;
      if (touchMode && touchReady) {
        if (tappedPanel) {
          bestTouchPanel = tappedPanel;
        } else {
          const viewCenter = vh * 0.52;
          let bestDist = Infinity;
          panels.forEach((p) => {
            const r = p.getBoundingClientRect();
            const cardCenter = r.top + r.height * 0.5;
            const dist = Math.abs(cardCenter - viewCenter);
            const visible = r.bottom > vh * 0.15 && r.top < vh * 0.88;
            if (visible && dist < bestDist && dist < vh * 0.44) {
              bestDist = dist;
              bestTouchPanel = p;
            }
          });
        }
      }

      panels.forEach((panel, idx) => {
        const r = panel.getBoundingClientRect();
        const isFocusedTouch = touchMode && panel === bestTouchPanel;
        panel.classList.toggle("is-active-touch", isFocusedTouch);

        let lx, ly;
        if (touchMode && !pointer.touchActive) {
          // Gentle autonomous rim-light orbit on mobile so specular borders & parallax feel alive without a mouse!
          const angle = time * 0.65 + idx * 1.6;
          lx = r.width * (0.5 + Math.cos(angle) * 0.42);
          ly = r.height * (0.5 + Math.sin(angle) * 0.42);
        } else {
          lx = pointer.tx - r.left;
          ly = pointer.ty - r.top;
        }

        panel.style.setProperty("--mx", `${lx.toFixed(1)}px`);
        panel.style.setProperty("--my", `${ly.toFixed(1)}px`);

        if (panel.dataset.tilt === "1" && !reducedMotion.matches) {
          let sp = cardSprings.get(panel);
          if (!sp) {
            sp = { rx: 0, ry: 0, px: 0, py: 0 };
            cardSprings.set(panel, sp);
          }

          let targetRx = 0, targetRy = 0, targetPx = 0, targetPy = 0;
          if (touchMode && !pointer.touchActive) {
            if (isFocusedTouch) {
              // Keep card outer frame 100% centered/unrotated at rest on mobile;
              // gently float only the inner parallax layers!
              targetPx = Math.cos(time * 0.55 + idx) * 0.28;
              targetPy = Math.sin(time * 0.7 + idx) * 0.28;
            }
          } else {
            const inside = lx >= 0 && lx <= r.width && ly >= 0 && ly <= r.height;
            targetRx = inside ? ((ly / r.height) - 0.5) * -2.8 : 0;
            targetRy = inside ? ((lx / r.width) - 0.5) * 2.8 : 0;
            targetPx = inside ? (lx / r.width) - 0.5 : 0;
            targetPy = inside ? (ly / r.height) - 0.5 : 0;
          }

          sp.rx += (targetRx - sp.rx) * 0.11;
          sp.ry += (targetRy - sp.ry) * 0.11;
          sp.px += (targetPx - sp.px) * 0.11;
          sp.py += (targetPy - sp.py) * 0.11;

          if (Math.abs(sp.rx) > 0.01 || Math.abs(sp.ry) > 0.01) {
            panel.style.transform = `perspective(1200px) rotateX(${sp.rx.toFixed(2)}deg) rotateY(${sp.ry.toFixed(2)}deg)`;
          } else {
            panel.style.transform = "";
          }

          panel.querySelectorAll("[data-parallax]").forEach((inner) => {
            const amp = Number(inner.dataset.parallax) || 8;
            inner.style.transform = `translate3d(${(sp.px * amp).toFixed(1)}px, ${(sp.py * amp).toFixed(1)}px, 0)`;
          });
        }
      });

      // Steam Deck achievement percentage 84% <-> 100% (works on desktop :hover AND mobile scroll-focus/tap!)
      if (deckPctEl && deckCard) {
        const isActive = deckCard.matches(":hover") || deckCard.classList.contains("is-active-touch");
        const targetPct = isActive ? 100 : 84;
        deckPctValue += (targetPct - deckPctValue) * 0.22;
        if (Math.abs(targetPct - deckPctValue) < 0.35) deckPctValue = targetPct;
        const rounded = Math.round(deckPctValue);
        deckPctEl.textContent = `${rounded}%`;
        deckPctEl.setAttribute("fill", rounded >= 100 ? "#10B981" : "#FFFFFF");
      }

      // Ambient dust motes around Heart of Thorns
      const cDust = document.getElementById("canvasThornsDust");
      if (cDust && !reducedMotion.matches) {
        const ctx = cDust.getContext("2d");
        const W = cDust.width;
        const H = cDust.height;
        ctx.clearRect(0, 0, W, H);
        motes.forEach((m) => {
          m.x = (m.x + m.vx + Math.sin(time + m.y * 6) * 0.0003 + 1) % 1;
          m.y = (m.y + m.vy + 1) % 1;
          const alpha = Math.sin(m.y * Math.PI) * 0.5;
          ctx.fillStyle = m.rose
            ? `rgba(226, 168, 158, ${alpha.toFixed(2)})`
            : `rgba(229, 184, 105, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(m.x * W, m.y * H, m.r * dpr, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Reactive 126 BPM crimson waveform (sweeps autonomously on touch devices without a mouse!)
      const cAud = document.getElementById("canvasAudio");
      if (cAud) {
        const ctx = cAud.getContext("2d");
        const W = cAud.width;
        const H = cAud.height;
        ctx.clearRect(0, 0, W, H);
        const rect = cAud.getBoundingClientRect();
        const normX = (touchMode && !pointer.touchActive)
          ? 0.5 + Math.sin(time * 0.55) * 0.32
          : Math.max(0.2, Math.min(0.9, (pointer.x - rect.left) / Math.max(1, rect.width)));
        const beat = reducedMotion.matches ? 0.3 : Math.pow((Math.sin(time * 4.3) + 1) * 0.5, 4);

        const padX = 5 * dpr;
        const spanW = Math.max(10, W - padX * 2);
        const bars = 28;
        const step = spanW / bars;

        for (let i = 0; i < bars; i++) {
          const f = i / bars;
          const res = Math.exp(-Math.pow(f - normX, 2) / 0.055);
          const bh = (6 + Math.abs(Math.sin(i * 0.65 - time * 1.9)) * 26 + res * 26 + (i % 4 === 0 ? beat * 15 : 0)) * dpr;
          ctx.fillStyle = res > 0.42
            ? "rgba(255, 46, 85, 0.82)"
            : "rgba(255, 46, 85, 0.25)";
          ctx.fillRect(padX + i * step, H * 0.48 - bh * 0.5, 2.1 * dpr, bh);
        }

        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 68, 104, 0.96)";
        ctx.lineWidth = 1.7 * dpr;
        for (let x = padX; x <= W - padX; x += 3 * dpr) {
          const u = (x - padX) / spanW;
          const env = Math.sin(u * Math.PI);
          const y = H * 0.48
            + Math.sin(u * (13 + normX * 12) - time * 2.3) * (14 + beat * 7) * dpr * env
            + Math.cos(u * 27 + time * 1.4) * (3.5 * dpr) * env;
          if (x === padX) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInteractiveStage);
  } else {
    initInteractiveStage();
  }
})();
