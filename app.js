(function () {
  const DATA = window.UNIVERSE_DATA;
  const SESSION_KEY = "shamanistye_portal_auth_v1";

  // ==================== STARFIELD ====================
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  let stars = [];

  function resizeStars() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor((canvas.width * canvas.height) / 16000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.9 + 0.5,
      a: Math.random() * 0.65 + 0.18,
      da: (Math.random() * 0.012 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
      color: Math.random() > 0.72 ? "#ffd870" : "#ffffff"
    }));
  }

  function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.a += s.da;
      if (s.a > 0.88 || s.a < 0.12) s.da *= -1;
      ctx.globalAlpha = s.a;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateStars);
  }

  window.addEventListener("resize", resizeStars);
  resizeStars();
  animateStars();

  // ==================== AUTH ====================
  const loginScreen = document.getElementById("login-screen");
  const portal = document.getElementById("portal");
  const loginForm = document.getElementById("login-form");
  const loginCard = document.querySelector(".login-card");
  const loginInput = document.getElementById("login-input");
  const passwordInput = document.getElementById("password-input");
  const loginError = document.getElementById("login-error");
  const togglePass = document.getElementById("toggle-pass");
  const logoutBtn = document.getElementById("logout-btn");

  document.getElementById("login-studio-name").textContent = DATA.studio.name;
  document.getElementById("login-tg-link").href = DATA.studio.telegram;

  togglePass.addEventListener("click", () => {
    const isPwd = passwordInput.type === "password";
    passwordInput.type = isPwd ? "text" : "password";
    togglePass.textContent = isPwd ? "🙈" : "👁";
  });

  async function sha256(str) {
    if (!window.crypto || !window.crypto.subtle) return null;
    const buf = await window.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(str)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function showPortal() {
    loginScreen.classList.add("hidden");
    portal.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showLogin() {
    portal.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    loginError.textContent = "";
    passwordInput.value = "";
  }

  if (localStorage.getItem(SESSION_KEY) === "1") {
    showPortal();
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = loginInput.value.trim().toLowerCase();
    const pass = passwordInput.value;

    const loginOk = user === DATA.auth.login.toLowerCase();
    let passOk = false;
    if (DATA.auth.passwordPlain) {
      passOk = pass === DATA.auth.passwordPlain;
    } else if (DATA.auth.passwordHash) {
      const hash = await sha256(pass);
      passOk = hash === DATA.auth.passwordHash;
    }

    if (loginOk && passOk) {
      localStorage.setItem(SESSION_KEY, "1");
      loginError.textContent = "";
      showPortal();
    } else {
      loginError.textContent = "Неверный логин или пароль. Добби внимательно проверяет! 🐾";
      loginCard.classList.remove("shake");
      void loginCard.offsetWidth;
      loginCard.classList.add("shake");
    }
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    showLogin();
  });

  // ==================== RENDER CONTENT ====================
  document.getElementById("hero-bg-img").src = DATA.universe.heroImage;
  document.getElementById("hero-title").textContent = DATA.universe.title;
  document.getElementById("hero-tagline").textContent = DATA.universe.tagline;

  // Footer contacts
  document.getElementById("footer-tg").href = DATA.studio.telegram;
  document.getElementById("footer-wa").href = `https://wa.me/${DATA.studio.whatsapp}`;

  // Characters
  const charsGrid = document.getElementById("characters-grid");
  charsGrid.innerHTML = DATA.characters
    .map(
      (c, i) => `
      <button type="button" class="char-card" data-char-index="${i}">
        <div class="char-img-wrap">
          <img src="${c.image}" alt="${c.name}" style="object-position: ${c.objectPosition || "center"};" loading="lazy" />
          <span class="char-badge">${c.tag}</span>
        </div>
        <div class="char-body">
          <span class="char-role">${c.role}</span>
          <h3 class="char-name">${c.name}</h3>
          <p class="char-snippet">${c.quote}</p>
          <span class="char-more">Открыть карточку →</span>
        </div>
      </button>
    `
    )
    .join("");

  // Gallery
  const galleryGrid = document.getElementById("gallery-grid");
  galleryGrid.innerHTML = DATA.frames
    .map(
      (f, i) => `
      <button type="button" class="frame-card" data-frame-index="${i}">
        <img src="${f.image}" alt="${f.title}" loading="lazy" />
        <div class="frame-overlay">
          <span class="frame-scene">${f.scene}</span>
          <span class="frame-title">${f.title}</span>
        </div>
      </button>
    `
    )
    .join("");

  // Movie section
  document.getElementById("movie-title").textContent = DATA.movie.title;
  document.getElementById("movie-duration").textContent = DATA.movie.duration;
  document.getElementById("movie-desc").textContent = DATA.movie.description;
  document.getElementById("movie-watch-btn").href = DATA.movie.yandexDiskUrl;
  document.getElementById("movie-download-btn").href = DATA.movie.yandexDiskUrl;

  const playerBox = document.getElementById("movie-player-box");
  const directUrl = DATA.movie.videoDirectUrl;
  const embedUrl = DATA.movie.videoEmbedUrl || DATA.movie.vkEmbedUrl;
  if (directUrl) {
    playerBox.innerHTML = `
      <video
        controls
        playsinline
        preload="metadata"
        poster="${DATA.movie.poster}"
        src="${directUrl}"
      >
        Ваш браузер не поддерживает воспроизведение видео.
      </video>
    `;
  } else if (embedUrl) {
    playerBox.innerHTML = `
      <iframe
        src="${embedUrl}"
        allow="clipboard-write; autoplay; encrypted-media; fullscreen; picture-in-picture;"
        allowfullscreen
        title="${DATA.movie.title}"
      ></iframe>
    `;
  } else {
    playerBox.innerHTML = `
      <a href="${DATA.movie.yandexDiskUrl}" target="_blank" rel="noopener" class="poster-play" aria-label="Смотреть мультфильм ${DATA.movie.title}">
        <img src="${DATA.movie.poster}" alt="${DATA.movie.title}" />
        <div class="poster-play-overlay">
          <div class="play-circle">▶</div>
          <span class="play-label">Открыть плеер · Яндекс.Диск</span>
        </div>
      </a>
    `;
  }

  // Locked Episodes
  const episodesGrid = document.getElementById("episodes-grid");
  episodesGrid.innerHTML = DATA.lockedEpisodes
    .map(
      (ep, i) => `
      <article class="episode-card">
        <div class="episode-thumb">
          <img src="${ep.image}" alt="${ep.title}" loading="lazy" />
          <div class="episode-lock">
            <div class="lock-circle">🔒</div>
            <span class="lock-tag">${ep.badge}</span>
          </div>
        </div>
        <div class="episode-body">
          <span class="episode-num">${ep.num}</span>
          <h3 class="episode-title">${ep.title}</h3>
          <p class="episode-teaser">${ep.teaser}</p>
          <div class="episode-footer">
            <span class="episode-meta">${ep.meta}</span>
            <button type="button" class="btn btn-gold btn-sm btn-block" data-order-index="${i}">
              Заказать этот эпизод ✨
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  // ==================== MODALS ====================
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.dataset.close));
  });

  // Character modal
  charsGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-char-index]");
    if (!card) return;
    const c = DATA.characters[Number(card.dataset.charIndex)];
    document.getElementById("char-modal-img").src = c.image;
    document.getElementById("char-modal-img").alt = c.name;
    document.getElementById("char-modal-tag").textContent = c.tag;
    document.getElementById("char-modal-role").textContent = c.role;
    document.getElementById("char-modal-name").textContent = c.name;
    document.getElementById("char-modal-quote").textContent = c.quote;
    document.getElementById("char-modal-bio").textContent = c.bio;
    document.getElementById("char-modal-traits").innerHTML = c.traits
      .map((t) => `<span class="trait-chip">${t}</span>`)
      .join("");
    openModal("char-modal");
  });

  // Lightbox
  let currentFrame = 0;

  function renderFrame(index) {
    currentFrame = (index + DATA.frames.length) % DATA.frames.length;
    const f = DATA.frames[currentFrame];
    document.getElementById("lb-img").src = f.image;
    document.getElementById("lb-img").alt = f.title;
    document.getElementById("lb-scene").textContent = f.scene;
    document.getElementById("lightbox-title").textContent = f.title;
    document.getElementById("lb-desc").textContent = f.desc;
    document.getElementById("lb-counter").textContent = `${currentFrame + 1} / ${DATA.frames.length}`;
  }

  galleryGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-frame-index]");
    if (!card) return;
    renderFrame(Number(card.dataset.frameIndex));
    openModal("lightbox-modal");
  });

  document.getElementById("lb-prev").addEventListener("click", () => renderFrame(currentFrame - 1));
  document.getElementById("lb-next").addEventListener("click", () => renderFrame(currentFrame + 1));

  // Order episode modal
  function openOrderModal(title) {
    const msg = title
      ? `Привет! Хотим заказать продолжение для «${DATA.universe.title}» — эпизод «${title}» ✨`
      : `Привет! Хотим заказать новый эпизод для «${DATA.universe.title}» ✨`;
    const encoded = encodeURIComponent(msg);

    document.getElementById("order-modal-title").textContent = title
      ? `«${title}»`
      : "Заказать новый эпизод";
    document.getElementById("order-modal-desc").textContent = title
      ? "Отличная идея! Напишите студии в Telegram или WhatsApp — обсудим сюжет, шутки и добавим серию прямо в ваш личный кинозал."
      : "Расскажите о празднике или идее новой серии — мы превратим её в следующий выпуск вашей семейной мультвселенной!";

    const tgBase = DATA.studio.telegram.replace(/\/$/, "");
    document.getElementById("order-tg-btn").href = `${tgBase}?text=${encoded}`;
    document.getElementById("order-wa-btn").href = `https://wa.me/${DATA.studio.whatsapp}?text=${encoded}`;
    openModal("order-modal");
  }

  episodesGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-order-index]");
    if (!btn) return;
    const ep = DATA.lockedEpisodes[Number(btn.dataset.orderIndex)];
    openOrderModal(ep.title);
  });

  document.getElementById("order-header-btn").addEventListener("click", () => {
    openOrderModal("");
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ["char-modal", "lightbox-modal", "order-modal"].forEach(closeModal);
    }
    const lbOpen = !document.getElementById("lightbox-modal").classList.contains("hidden");
    if (lbOpen && e.key === "ArrowLeft") renderFrame(currentFrame - 1);
    if (lbOpen && e.key === "ArrowRight") renderFrame(currentFrame + 1);
  });
})();
