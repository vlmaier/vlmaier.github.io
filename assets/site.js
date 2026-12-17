/* ==========================================================================
   Vladas Maier — V1 Obsidian Schematic Interactive Engine
   - 3-step orthogonal 3D cylinder slogan drum (write code -> read code -> talk to machines)
   - Next Unlock 84% -> 100% hover counter synchronized with emerald ring completion
   - 60fps damped spring 3D card tilt, specular rim tracking & inner parallax
   - Ambient dust motes (Heart of Thorns) & 126 BPM crimson waveform (MINIMAL TECHNO)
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
    const measurer = document.getElementById("drumMeasurer");
    if (!measurer) return DRUM_STEPS.map((s) => s.length * 26);
    return DRUM_STEPS.map((phrase) => {
      measurer.textContent = phrase;
      return Math.ceil(measurer.getBoundingClientRect().width) + 2;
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
      const span = `<span class="${cls}">${word}</span>`;
      return i < DRUM_STEPS.length - 1
        ? `${span}<span class="trail-arrow">&rarr;</span>`
        : span;
    }).join("");
  }

  function layoutDrumGeometry(stepIndex) {
    const slot = document.getElementById("drumSlot");
    const rotor = document.getElementById("drumRotor");
    if (!slot || !rotor) return;

    const faces = Array.from(rotor.querySelectorAll(".drum-face"));
    const radius = Math.max(18, Math.round(slot.getBoundingClientRect().height / 2));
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
    const radius = Math.max(18, Math.round(slot.getBoundingClientRect().height / 2));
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

    rotor.style.transition = "transform 0.58s cubic-bezier(0.22, 1, 0.36, 1)";
    slot.style.transition = "width 0.5s cubic-bezier(0.16, 1, 0.3, 1)";

    let delay = 550;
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
          const rNow = Math.max(18, Math.round(slot.getBoundingClientRect().height / 2));
          const wNow = measurePhraseWidths();
          slot.style.width = `${wNow[next]}px`;
          rotor.style.transform = `translateZ(${-rNow}px) rotateX(${next * 90}deg)`;
          updateDrumTrail(next, struck);
        }, delay + 280)
      );

      delay += 920;
    }
  }

  // Expose replay handler for clicks on the drum or trail
  window.playDrumSequence = playDrumSequence;

  window.addEventListener("resize", () => {
    layoutDrumGeometry(drumStep);
    resizeCanvases();
  });

  // =========================================================================
  // 60FPS PHYSICS, STEAM DECK 84%->100% HOVER COUNTER & ARTWORK CANVASES
  // =========================================================================
  const pointer = { x: 500, y: 300, tx: 500, ty: 300 };
  const cardSprings = new WeakMap();
  let deckPctValue = 84;

  window.addEventListener("mousemove", (e) => {
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
  });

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

  function initInteractiveStage() {
    const slot = document.getElementById("drumSlot");
    if (slot) {
      slot.addEventListener("click", playDrumSequence);
      const trail = document.getElementById("drumTrail");
      if (trail) trail.addEventListener("click", playDrumSequence);

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => playDrumSequence());
      } else {
        setTimeout(playDrumSequence, 80);
      }
    }

    const deckCard = document.getElementById("cardNextUnlock");

    const panels = Array.from(document.querySelectorAll(".kinetic-panel"));
    if (panels.length === 0) return;

    resizeCanvases();

    const motes = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0005,
      vy: -0.0004 - Math.random() * 0.0007,
      r: 0.7 + Math.random() * 1.1,
      rose: Math.random() > 0.5
    }));

    const deckPctEl = document.getElementById("deckPctText");
    let time = 0;

    function tick() {
      const dpr = window.devicePixelRatio || 1;
      time += 0.028;
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;

      // Smoothly animate Steam Deck achievement percentage 84% <-> 100% in exact sync with CSS :hover
      if (deckPctEl && deckCard) {
        const isHovered = deckCard.matches(":hover");
        const targetPct = isHovered ? 100 : 84;
        deckPctValue += (targetPct - deckPctValue) * 0.22;
        if (Math.abs(targetPct - deckPctValue) < 0.35) deckPctValue = targetPct;
        const rounded = Math.round(deckPctValue);
        deckPctEl.textContent = `${rounded}%`;
        deckPctEl.setAttribute("fill", rounded >= 100 ? "#10B981" : "#FFFFFF");
      }

      // Damped spring 3D tilt & inner parallax
      panels.forEach((panel) => {
        const r = panel.getBoundingClientRect();
        const lx = pointer.tx - r.left;
        const ly = pointer.ty - r.top;
        panel.style.setProperty("--mx", `${lx}px`);
        panel.style.setProperty("--my", `${ly}px`);

        if (panel.dataset.tilt === "1") {
          let sp = cardSprings.get(panel);
          if (!sp) {
            sp = { rx: 0, ry: 0, px: 0, py: 0 };
            cardSprings.set(panel, sp);
          }

          const inside = lx >= 0 && lx <= r.width && ly >= 0 && ly <= r.height;
          const targetRx = inside ? ((ly / r.height) - 0.5) * -2.8 : 0;
          const targetRy = inside ? ((lx / r.width) - 0.5) * 2.8 : 0;
          const targetPx = inside ? (lx / r.width) - 0.5 : 0;
          const targetPy = inside ? (ly / r.height) - 0.5 : 0;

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

      // Ambient dust motes around Heart of Thorns
      const cDust = document.getElementById("canvasThornsDust");
      if (cDust) {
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

      // Reactive 126 BPM crimson waveform next to Rick & Morty cover
      const cAud = document.getElementById("canvasAudio");
      if (cAud) {
        const ctx = cAud.getContext("2d");
        const W = cAud.width;
        const H = cAud.height;
        ctx.clearRect(0, 0, W, H);
        const rect = cAud.getBoundingClientRect();
        const normX = Math.max(0.2, Math.min(0.9, (pointer.x - rect.left) / Math.max(1, rect.width)));
        const beat = Math.pow((Math.sin(time * 4.3) + 1) * 0.5, 4);

        const padX = 6 * dpr;
        const spanW = Math.max(10, W - padX * 2);
        const bars = 32;
        const step = spanW / bars;

        for (let i = 0; i < bars; i++) {
          const f = i / bars;
          const res = Math.exp(-Math.pow(f - normX, 2) / 0.05);
          const bh = (6 + Math.abs(Math.sin(i * 0.65 - time * 1.9)) * 28 + res * 28 + (i % 4 === 0 ? beat * 16 : 0)) * dpr;
          ctx.fillStyle = res > 0.42
            ? "rgba(255, 46, 85, 0.8)"
            : "rgba(255, 46, 85, 0.24)";
          ctx.fillRect(padX + i * step, H * 0.48 - bh * 0.5, 2.2 * dpr, bh);
        }

        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 68, 104, 0.96)";
        ctx.lineWidth = 1.7 * dpr;
        for (let x = padX; x <= W - padX; x += 3 * dpr) {
          const u = (x - padX) / spanW;
          const env = Math.sin(u * Math.PI);
          const y = H * 0.48
            + Math.sin(u * (13 + normX * 12) - time * 2.3) * (15 + beat * 8) * dpr * env
            + Math.cos(u * 27 + time * 1.4) * (4 * dpr) * env;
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
