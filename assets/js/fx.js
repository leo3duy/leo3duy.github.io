// Visual extras: pixel knight mascot, XP bar + achievements, card tilt, hero particles.
// Everything is optional decoration; the page works the same without this file.
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  // ---------- Pixel knight ----------
  const PALETTE = {
    k: "#14161c", s: "#c9d0dc", S: "#f2f5fa", d: "#5a6273",
    r: "#e2504a", R: "#a3302c", B: "#4f7be0", N: "#2c4a9a",
    y: "#ffb648", Y: "#c47f1e", w: "#e8f4ff", b: "#7a4a24", p: "#f2c29a",
  };
  // Hidden gnome sprite (16x20), with its own palette.
  const GNOME_PALETTE = {
    k: "#14161c", r: "#e2504a", R: "#a3302c", h: "#ff8a7a", f: "#f2c29a", n: "#e07a62",
    W: "#f2f5fa", g: "#b9c2d0", B: "#5aa9e0", N: "#2f6fae", y: "#9a6a2a", Y: "#ffd36b",
    b: "#7a4a24", w: "#e8eef5", d: "#9aa3b2",
  };
  const GNOME = [
    "........k", ".......krk", ".......khk", "......khRk", "......khRk",
    ".....khrRk", ".....khrrRk", "....khrrrRk", "....krrrrrRk",
    "...kWggffggWk", "...WffkffkffW", "..kWWWfnnfWWWk", "..kWWWWWWWWWWk",
    "..kBWWWWWWWWBk", "..kBBgWWWWgBBk", "..kNBBBggBBBNk", "..kyyyyYYyyyyk",
    "...kbbbkkbbbk", "..kwwwdkkwwwdk",
  ];
  const KNIGHT = [
    "......rrr",
    ".....rrRr",
    ".....kkkkkk...w",
    "....kSSssssk..w",
    "....kSkkkkdk..w",
    "....ksssssdk..w",
    ".....kddddk...w",
    "...kBBBBBBBBkyYy",
    "..kpBBBBBBBBppbp",
    "..kpNyyyyyyNk.b",
    "...kBBBBBBBBk.Y",
    "...kNNNkkNNNk",
    "...kdddkkdddk",
    "..kkkkk..kkkkk",
  ];

  function drawSprite(canvas, rows, palette = PALETTE, h = 16) {
    const w = 16;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    rows.forEach((row, y) =>
      [...row.padEnd(w, ".")].forEach((ch, x) => {
        if (!palette[ch]) return;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x, y + 1, 1, 1);
      })
    );
  }

  const mascot = document.createElement("div");
  mascot.className = "mascot";
  mascot.innerHTML = `<div class="mascot__bubble" role="status" aria-live="polite"></div>
    <button class="mascot__body" aria-label="Pixel knight mascot"><canvas></canvas></button>`;
  document.body.append(mascot);
  drawSprite(mascot.querySelector("canvas"), KNIGHT);

  const bubble = mascot.querySelector(".mascot__bubble");
  const body = mascot.querySelector(".mascot__body");
  let bubbleTimer;
  function say(text, ms = 2800) {
    bubble.textContent = text;
    mascot.classList.add("is-talking");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => mascot.classList.remove("is-talking"), ms);
  }
  function hop() {
    body.classList.remove("is-hopping");
    void body.offsetWidth;
    body.classList.add("is-hopping");
  }

  const TIPS = [
    "Hi! Click any game to see it in action.",
    "I guard this portfolio. 11+ years of games behind it.",
    "Looking to hire? LinkedIn is at the bottom.",
    "Fun fact: I'm 16×16 pixels, drawn in code.",
  ];
  let tip = 0;
  body.addEventListener("click", () => {
    hop();
    say(TIPS[tip++ % TIPS.length]);
    unlock("squire");
  });

  // Faces into the page by default; turns around only if the cursor passes to its right.
  if (finePointer) {
    addEventListener("pointermove", (e) => {
      const r = body.getBoundingClientRect();
      mascot.classList.toggle("is-facing-right", e.clientX > r.left + r.width / 2);
    }, { passive: true });
  }

  // React once per game when hovering its card.
  const seenCards = new Set();
  let hoverTimer;
  document.addEventListener("pointerover", (e) => {
    const card = e.target.closest?.(".card");
    if (!card || !finePointer || seenCards.has(card.dataset.id)) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      seenCards.add(card.dataset.id);
      const title = card.querySelector(".card__title")?.textContent;
      if (title && !mascot.classList.contains("is-talking")) { hop(); say(`Ooh, ${title}!`, 1800); }
    }, 450);
  });
  document.addEventListener("pointerout", (e) => {
    if (e.target.closest?.(".card")) clearTimeout(hoverTimer);
  });

  // ---------- Achievements ----------
  const ACHIEVEMENTS = {
    first: { title: "First quest", text: "Opened a project" },
    explorer: { title: "Explorer", text: "Opened 3 projects" },
    gallery: { title: "Screenshot hunter", text: "Browsed a gallery" },
    squire: { title: "Squire", text: "Said hi to the knight" },
    levelup: { title: "Level up!", text: "Reached the end of the portfolio" },
    gnome: { title: "Gnome spotter", text: "Caught the hidden gnome" },
  };
  const unlocked = new Set(store.get("achievements") ?? []);
  const toasts = document.createElement("div");
  toasts.className = "toasts";
  toasts.setAttribute("aria-live", "polite");
  document.body.append(toasts);

  function unlock(id) {
    if (unlocked.has(id)) return;
    unlocked.add(id);
    store.set("achievements", [...unlocked]);
    const a = ACHIEVEMENTS[id];
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span class="toast__icon" aria-hidden="true">★</span>
      <span><small>Achievement unlocked</small><b>${a.title}</b>${a.text}</span>`;
    toasts.append(el);
    setTimeout(() => el.classList.add("is-leaving"), 3200);
    setTimeout(() => el.remove(), 3700);
  }

  const opened = new Set();
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (card) {
      opened.add(card.dataset.id);
      unlock("first");
      if (opened.size >= 3) unlock("explorer");
    }
    if (e.target.closest("[data-shot]")) unlock("gallery");
  });

  // ---------- Hidden gnome (easter egg) ----------
  // Every so often a gnome peeks in from the left or right edge. Click it and it hides.
  const gnome = document.createElement("button");
  gnome.className = "gnome";
  gnome.setAttribute("aria-label", "A gnome peeking in. Click to catch it");
  gnome.tabIndex = -1;
  gnome.innerHTML = "<canvas></canvas>";
  document.body.append(gnome);
  drawSprite(gnome.firstElementChild, GNOME, GNOME_PALETTE, 20);

  let gnomeTimer;
  function scheduleGnome(min = 8000, spread = 10000) {
    clearTimeout(gnomeTimer);
    gnomeTimer = setTimeout(peekGnome, min + Math.random() * spread);
  }
  function peekGnome() {
    if (document.hidden || document.querySelector("dialog[open]")) return scheduleGnome(8000, 8000);
    const side = Math.random() < 0.5 ? "left" : "right";
    gnome.className = `gnome gnome--${side}`;
    gnome.style.top = `${22 + Math.random() * 46}%`;
    gnome.tabIndex = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => gnome.classList.add("is-peeking")));
    gnomeTimer = setTimeout(hideGnome, 4200);
  }
  function hideGnome(caught = false) {
    gnome.classList.remove("is-peeking");
    gnome.classList.toggle("is-caught", caught);
    gnome.tabIndex = -1;
    scheduleGnome(caught ? 20000 : 8000);
  }
  gnome.addEventListener("click", () => {
    if (!gnome.classList.contains("is-peeking")) return;
    hideGnome(true);
    if (!unlocked.has("gnome")) { hop(); say("Wait... was that a gnome?!", 2600); }
    unlock("gnome");
  });
  scheduleGnome(5000, 5000);

  // ---------- XP bar ----------
  const xp = document.createElement("div");
  xp.className = "xpbar";
  xp.innerHTML = `<div class="xpbar__fill"></div>`;
  document.body.append(xp);
  const fill = xp.firstElementChild;
  let ticking = false;
  function updateXP() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = max > 0 ? Math.min(1, scrollY / max) : 1;
    fill.style.transform = `scaleX(${pct})`;
    if (pct > 0.98) {
      if (!unlocked.has("levelup")) { hop(); say("LEVEL UP! Thanks for visiting.", 3200); }
      unlock("levelup");
    }
  }
  addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateXP); }
  }, { passive: true });
  updateXP();

  // ---------- Card tilt (desktop only) ----------
  if (finePointer && !reduceMotion) {
    const grid = document.getElementById("grid");
    grid?.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
      card.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
      card.style.setProperty("--gx", `${x * 100}%`);
      card.style.setProperty("--gy", `${y * 100}%`);
    });
    grid?.addEventListener("pointerout", (e) => {
      const card = e.target.closest(".card");
      if (card && !card.contains(e.relatedTarget)) {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      }
    });
  }

  // ---------- Stats count-up ----------
  const stats = document.querySelector(".stats");
  if (stats && !reduceMotion) {
    const items = [...stats.querySelectorAll("dt")].map((el) => {
      const [, num, rest] = el.textContent.match(/^(\d+)(.*)$/) ?? [];
      return num ? { el, target: +num, rest } : null;
    }).filter(Boolean);
    items.forEach((it) => (it.el.textContent = `0${it.rest}`));
    new IntersectionObserver(([entry], obs) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now(), dur = 1100;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        items.forEach((it) => (it.el.textContent = `${Math.round(it.target * e)}${it.rest}`));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 }).observe(stats);
  }

  // ---------- Hero particles ----------
  const hero = document.querySelector(".hero");
  if (hero) {
    const canvas = document.createElement("canvas");
    canvas.className = "hero__fx";
    canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);
    const ctx = canvas.getContext("2d");
    const COLORS = ["#6fd6c4", "#ffb648", "#9aa3b2", "#9fbcff"];
    const count = innerWidth < 640 ? 40 : 90;
    let W = 0, H = 0, dpr = 1, mx = 0, my = 0, running = false, last = 0;
    const parts = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(),
      z: 0.3 + Math.random() * 0.7,
      size: 2 + Math.floor(Math.random() * 4),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      phase: Math.random() * Math.PI * 2,
      glow: Math.random() < 0.1,
    }));

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        const px = Math.round(p.x * W + mx * 40 * p.z);
        const py = Math.round(p.y * H + my * 26 * p.z);
        ctx.fillStyle = p.color;
        if (p.glow) {
          // Sparkle: pulsing pixel cross with a soft halo.
          const pulse = 0.5 + 0.5 * Math.sin(t / 450 + p.phase);
          const s = 3, arm = Math.round(2 + pulse * 4);
          ctx.globalAlpha = 0.6 + 0.4 * pulse;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6 + pulse * 10;
          ctx.fillRect(px, py, s, s);
          ctx.fillRect(px - arm, py + 1, s + arm * 2, 1);
          ctx.fillRect(px + 1, py - arm, 1, s + arm * 2);
          ctx.shadowBlur = 0;
        } else {
          ctx.globalAlpha = (0.38 + 0.45 * p.z) * (0.7 + 0.3 * Math.sin(t / 700 + p.phase));
          ctx.fillRect(px, py, p.size, p.size);
        }
      }
    }
    function frame(t) {
      if (!running) return;
      const dt = Math.min(50, t - (last || t)) / 1000;
      last = t;
      for (const p of parts) {
        p.y -= (0.02 + 0.035 * p.z) * dt;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      }
      draw(t);
      requestAnimationFrame(frame);
    }
    function start() { if (!running && !reduceMotion) { running = true; last = 0; requestAnimationFrame(frame); } }
    function stop() { running = false; }

    resize();
    draw(0);
    addEventListener("resize", () => { resize(); draw(performance.now()); });
    if (finePointer) {
      addEventListener("pointermove", (e) => {
        mx = e.clientX / innerWidth - 0.5;
        my = e.clientY / innerHeight - 0.5;
      }, { passive: true });
    }
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(hero);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }
})();
