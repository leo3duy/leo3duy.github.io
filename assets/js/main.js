(() => {
  const grid = document.getElementById("grid");
  const modal = document.getElementById("modal");
  const modalBody = document.getElementById("modal-body");

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stageLabel = (id) => STAGES.find((s) => s.id === id)?.label ?? id;

  function cover(p, eager) {
    if (p.image) {
      return `<div class="cover"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="${eager ? "eager" : "lazy"}" decoding="async" width="960" height="540"></div>`;
    }
    return `<div class="cover cover--placeholder" style="--h:${p.hue ?? 200}"><span>${esc(p.title)}</span></div>`;
  }

  const CATEGORY_LABEL = { professional: "Professional", personal: "Personal" };

  const chips = (p) =>
    `<li class="chip--cat chip--${p.category}">${CATEGORY_LABEL[p.category]}</li>` +
    (p.award ? `<li class="chip--award">🏆 ${esc(p.award)}</li><li class="chip--break" aria-hidden="true"></li>` : "") +
    (p.play || p.itch ? `<li class="chip--play">▶ Playable</li>` : "") +
    (p.tech ?? []).map((t) => `<li class="chip--tech">${esc(t)}</li>`).join("") +
    p.platforms.map((t) => `<li>${esc(t)}</li>`).join("");

  function gallery(p) {
    const thumbs = p.gallery.length > 1
      ? `<div class="gallery__thumbs">${p.gallery.map((src, i) =>
          `<button data-shot="${esc(src)}" aria-label="Image ${i + 1}"${i === 0 ? ' aria-current="true"' : ""}><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>`
      : "";
    return `<div class="gallery"><img class="gallery__main" src="${esc(p.gallery[0])}" alt="${esc(p.title)} gameplay">${thumbs}</div>`;
  }

  function renderGrid() {
    grid.innerHTML = PROJECTS.map((p, i) => `
        <button class="card" data-id="${p.id}" style="animation-delay:${i * 60}ms">
          ${cover(p, i < 2)}
          <div class="card__body">
            <span class="card__role">${esc(p.role)}</span>
            <span class="card__title">${esc(p.title)}</span>
            ${p.subtitle ? `<span class="card__subtitle">${esc(p.subtitle)}</span>` : ""}
            <ul class="chips">${chips(p)}</ul>
          </div>
        </button>`)
      .join("");
  }

  function openProject(id) {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p) return;
    modalBody.innerHTML = `
      <div data-media>${p.gallery?.length ? gallery(p) : cover(p, true)}</div>
      <div class="modal__content">
        <span class="card__role">${esc(p.role)}${p.studio ? (p.studioUrl ? ` at <a class="role-link" href="${esc(p.studioUrl)}" target="_blank" rel="noopener">${esc(p.studio)}</a>` : ` · ${esc(p.studio)}`) : ""}</span>
        <h3>${esc(p.title)}</h3>
        ${p.subtitle ? `<span class="card__subtitle">${esc(p.subtitle)}</span>` : ""}
        <p>${esc(p.summary)}</p>
        ${p.play ? `<a class="btn btn--primary modal__play" href="${esc(p.play)}" target="_blank" rel="noopener">▶ Play in browser</a>` : ""}
        ${p.itch ? `<a class="btn btn--primary modal__play" href="${esc(p.itch)}" target="_blank" rel="noopener">View on itch.io</a>` : ""}
        ${p.trailer ? `<a class="btn modal__play" href="${esc(p.trailer)}" target="_blank" rel="noopener">Watch trailer</a>` : ""}
        <ul class="list">${p.contributions.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        <ul class="chips">${chips(p)}${p.stages.map((s) => `<li>${stageLabel(s)}</li>`).join("")}</ul>
      </div>`;
    modal.showModal();
  }

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    openProject(card.dataset.id);
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) modal.close();
    const shot = e.target.closest("[data-shot]");
    if (shot) {
      modalBody.querySelector(".gallery__main").src = shot.dataset.shot;
      modalBody.querySelectorAll("[data-shot]").forEach((b) => b.toggleAttribute("aria-current", b === shot));
    }
  });
  modal.addEventListener("close", () => (modalBody.innerHTML = ""));

  renderGrid();
})();
