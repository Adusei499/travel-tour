/*PRELOADER*/
(function initPreloader() {
  const pre = document.getElementById("preloader");
  if (!pre) return;
  window.addEventListener("load", () => {
    setTimeout(() => pre.classList.add("hidden"), 600);
  });
})();

/*NAV SCROLL*/
(function initNav() {
  const nav = document.querySelector(".site-nav");
  if (!nav) return;
  const isHeroPage = document.querySelector(".hero-transparent");
  function updateNav() {
    const scrolled = window.scrollY > 60;
    nav.classList.toggle("scrolled", scrolled);
    if (isHeroPage) nav.classList.toggle("nav-transparent", !scrolled);
  }
  if (isHeroPage) nav.classList.add("nav-transparent");
  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();
})();

/*SCROLL PROGRESS BAR*/
(function initProgressBar() {
  const bar = document.getElementById("scroll-progress-bar");
  if (!bar) return;
  window.addEventListener(
    "scroll",
    () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    },
    { passive: true }
  );
})();

/*HAMBURGER MENU*/
function toggleMenu() {
  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  if (!burger || !mobileNav) return;
  const open = mobileNav.classList.toggle("open");
  burger.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
  burger.setAttribute("aria-expanded", open);
}
function closeMenu() {
  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  if (!burger || !mobileNav) return;
  mobileNav.classList.remove("open");
  burger.classList.remove("open");
  document.body.style.overflow = "";
  burger.setAttribute("aria-expanded", "false");
}
document.addEventListener("click", (e) => {
  const mn = document.getElementById("mobileNav");
  const b = document.getElementById("burger");
  if (!mn || !mn.classList.contains("open")) return;
  if (!mn.contains(e.target) && !b?.contains(e.target)) closeMenu();
});

/*SCROLL REVEAL*/
(function initReveal() {
  const targets = document.querySelectorAll(
    ".reveal, .reveal-left, .reveal-right"
  );
  if (!targets.length) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  targets.forEach((el) => obs.observe(el));
})();

/*BACK TO TOP*/
(function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;
  window.addEventListener(
    "scroll",
    () => btn.classList.toggle("visible", window.scrollY > 500),
    { passive: true }
  );
  btn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );
})();

/*TOAST*/
function showToast(msg, type = "", duration = 3500) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    document.body.appendChild(t);
  }
  t.className = "show " + type;
  t.textContent = msg;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), duration);
}

/*ACTIVE NAV LINK*/
(function highlightNav() {
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a, .mobile-nav a").forEach((a) => {
    const href = (a.getAttribute("href") || "").split("/").pop();
    if (href === current) a.classList.add("active");
    else a.classList.remove("active");
  });
})();

/*SMOOTH ANCHOR SCROLL*/
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    const offset =
      parseInt(
        getComputedStyle(document.documentElement).getPropertyValue("--nav-h")
      ) || 74;
    window.scrollTo({
      top: target.offsetTop - offset - 12,
      behavior: "smooth",
    });
    closeMenu();
  });
});

/*COUNTER ANIMATION*/
function animateCounter(el, target, suffix, duration) {
  if (el.dataset.animated) return;
  el.dataset.animated = "1";
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const val = Math.round(ease * target);
    el.textContent =
      (val >= 10000 ? (val / 1000).toFixed(0) + "k" : val.toLocaleString()) +
      suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function initCounters() {
  const els = document.querySelectorAll("[data-counter]");
  if (!els.length) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        animateCounter(
          el,
          parseInt(el.dataset.counter, 10),
          el.dataset.suffix || "",
          1800
        );
        obs.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  els.forEach((el) => obs.observe(el));
}
document.addEventListener("DOMContentLoaded", initCounters);

/*FORM VALIDATION*/
function validateForm(formEl) {
  let valid = true;
  formEl.querySelectorAll("[required]").forEach((field) => {
    const err = field.parentElement.querySelector(".form-error");
    let msg = "";
    if (!field.value.trim()) msg = "This field is required.";
    else if (
      field.type === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)
    )
      msg = "Enter a valid email.";
    else if (field.type === "tel" && field.value.replace(/\D/g, "").length < 7)
      msg = "Enter a valid phone number.";
    else if (field.tagName === "SELECT" && field.value === "")
      msg = "Please make a selection.";
    if (msg) {
      field.classList.add("error");
      if (err) {
        err.textContent = msg;
        err.classList.add("visible");
      }
      valid = false;
    } else {
      field.classList.remove("error");
      if (err) err.classList.remove("visible");
    }
  });
  return valid;
}

/*APPOINTMENT STORAGE*/
const APT_KEY = "ogkantinka_slots";
function getBookedSlots() {
  try {
    return JSON.parse(localStorage.getItem(APT_KEY) || "{}");
  } catch {
    return {};
  }
}
function bookSlot(dateStr, timeStr) {
  const b = getBookedSlots();
  if (!b[dateStr]) b[dateStr] = [];
  if (!b[dateStr].includes(timeStr)) b[dateStr].push(timeStr);
  try {
    localStorage.setItem(APT_KEY, JSON.stringify(b));
  } catch {}
}
function isSlotBooked(dateStr, timeStr) {
  const b = getBookedSlots();
  return Array.isArray(b[dateStr]) && b[dateStr].includes(timeStr);
}
function isDateFullyBooked(dateStr) {
  const b = getBookedSlots();
  return Array.isArray(b[dateStr]) && b[dateStr].length >= 8;
}

/*COOKIE BANNER*/
(function initCookieBanner() {
  if (localStorage.getItem("cookieConsent")) return;
  const banner = document.getElementById("cookieBanner");
  if (!banner) return;
  setTimeout(() => banner.classList.add("show"), 1400);
  document.getElementById("cookieAccept")?.addEventListener("click", () => {
    localStorage.setItem("cookieConsent", "accepted");
    banner.classList.remove("show");
    showToast("Cookie preferences saved. Thank you!", "success");
  });
  document.getElementById("cookieDecline")?.addEventListener("click", () => {
    localStorage.setItem("cookieConsent", "declined");
    banner.classList.remove("show");
  });
})();

/*LAZY IMAGES*/
(function initLazyImages() {
  const imgs = document.querySelectorAll("img[data-src]");
  if (!imgs.length) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const img = e.target;
        img.src = img.dataset.src;
        img.style.opacity = "0";
        img.onload = () => {
          img.style.transition = "opacity 0.5s ease";
          img.style.opacity = "1";
        };
        obs.unobserve(img);
      });
    },
    { rootMargin: "200px" }
  );
  imgs.forEach((img) => obs.observe(img));
})();

/*EXCHANGE RATE MODAL*/
const rateCurrencies = [
  { code: "USD", flag: "🇺🇸", name: "US Dollar" },
  { code: "EUR", flag: "🇪🇺", name: "Euro" },
  { code: "GBP", flag: "🇬🇧", name: "British Pound" },
  { code: "AED", flag: "🇦🇪", name: "UAE Dirham" },
  { code: "CAD", flag: "🇨🇦", name: "Canadian Dollar" },
  { code: "QAR", flag: "🇶🇦", name: "Qatari Riyal" },
  { code: "RON", flag: "🇷🇴", name: "Romanian Leu" },
  { code: "KWD", flag: "🇰🇼", name: "Kuwaiti Dinar" },
];
async function openRatesModal(e) {
  e && e.preventDefault();
  const modal = document.getElementById("ratesModal");
  if (!modal) return;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  const grid = document.getElementById("ratesGrid");
  if (!grid) return;
  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--gray-400)">Fetching live rates…</div>`;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/GHS");
    const data = await res.json();
    if (!data.rates) throw new Error("No rates");
    grid.innerHTML = rateCurrencies
      .map((c) => {
        const ghsPerUnit = data.rates[c.code]
          ? (1 / data.rates[c.code]).toFixed(2)
          : "—";
        return `<div style="background:var(--green-pale);border:1.5px solid var(--gray-200);border-radius:var(--r-md);padding:14px 18px;display:flex;align-items:center;justify:content:space-between;gap:16px;">
      <div style="display:flex;align-items:center;gap:12px;flex:1;">
        <span style="font-size:24pxpx;flex-shrink:0;">${c.flag}</span>
        <span style="font-family:var(--ff-body);font-weight:800;font-size:15px;color:var(--ink);flex-shrink:0;">${c.code}</span>
        <span style="font-size:11px;color:var(--gray-400);margin-bottom:8px">${c.name}</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
        <span style="font-family:var(--ff-body);font-weight:800;font-size:16px;color:var(--green)">GH₵ ${ghsPerUnit}</span>
        <span style="font-size:11px;color:var(--gray-400)">per 1 ${c.code}</span>
      </div>
      </div>`;
      })
      .join("");
    const updated = new Date(data.time_last_update_utc).toLocaleString(
      "en-GH",
      { dateStyle: "medium", timeStyle: "short" }
    );
    grid.innerHTML += `<div style="grid-column:1/-1;font-size:11px;color:var(--gray-400);text-align:right;margin-top:6px">Rates updated: ${updated} · Source: open.er-api.com</div>`;
  } catch {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:20px">
      <p style="color:var(--gray-500);margin-bottom:14px">Live rates temporarily unavailable. Contact us directly for today's rates.</p>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${rateCurrencies
        .map(
          (c) =>
            `<div style="text-align:center;padding:8px">${c.flag}<br/><strong style="font-size:12px">${c.code}</strong></div>`
        )
        .join("")}</div>
    </div>`;
  }
}
function closeRatesModal() {
  const modal = document.getElementById("ratesModal");
  if (modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
}

// CLIENT SUCCESS STORIES
const track = document.getElementById("storiesTrack");
const progressBar = document.getElementById("progressBar");
const dotsContainer = document.getElementById("storyDots");
const cards = Array.from(track.querySelectorAll(".story-card"));

cards.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.className = "dot";
  dot.setAttribute("role", "tab");
  dot.setAttribute("aria-label", `Go to story ${index + 1}`);
  dot.setAttribute("aria-selected", index === 0 ? "true" : "false");
  dot.addEventListener("click", () => scrollToCard(index));
  dotsContainer.appendChild(dot);
});

const dots = Array.from(dotsContainer.querySelectorAll(".dot"));

function scrollToCard(index) {
  const card = cards[index];

  const scrollPos =
    card.offsetLeft - track.clientWidth / 2 + card.offsetWidth / 2;

  track.scrollTo({
    left: scrollPos,
    behavior: "smooth",
  });
}

function updateScrollState() {
  const scrollLeft = track.scrollLeft;
  const maxScroll = track.scrollWidth - track.clientWidth;

  if (maxScroll > 0) {
    const scrollRatio = scrollLeft / maxScroll;

    progressBar.style.transform = `scaleX(${scrollRatio})`;
    progressBar.style.transformOrigin = "left";
  }

  const trackCenter = scrollLeft + track.clientWidth / 2;
  let activeIndex = 0;
  let minDistance = Infinity;

  cards.forEach((card, index) => {
    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    const distance = Math.abs(trackCenter - cardCenter);

    if (distance < minDistance) {
      minDistance = distance;
      activeIndex = index;
    }
  });

  dots.forEach((dot, index) => {
    const isActive = index === activeIndex;
    dot.classList.toggle("active", isActive);
    dot.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  cards.forEach((card, index) => {
    card.classList.toggle("snap-active", index === activeIndex);
  });
}

let isScrolling = false;
track.addEventListener(
  "scroll",
  () => {
    if (!isScrolling) {
      window.requestAnimationFrame(() => {
        updateScrollState();
        isScrolling = false;
      });
      isScrolling = true;
    }
  },
  { passive: true }
);

updateScrollState();

//PREV / NEXT BUTTONS
prevBtn.addEventListener("click", () => {
  const currentSnap = cards.findIndex((c) =>
    c.classList.contains("snap-active")
  );
  scrollToCard(Math.max(0, currentSnap - 1));
});

nextBtn.addEventListener("click", () => {
  const currentSnap = cards.findIndex((c) =>
    c.classList.contains("snap-active")
  );
  scrollToCard(Math.min(cards.length - 1, currentSnap + 1));
});

//KEYBOARD NAVIGATION
track.addEventListener("keydown", (e) => {
  const currentSnap = cards.findIndex((c) =>
    c.classList.contains("snap-active")
  );
  if (e.key === "ArrowRight") {
    e.preventDefault();
    scrollToCard(Math.min(cards.length - 1, currentSnap + 1));
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    scrollToCard(Math.max(0, currentSnap - 1));
  }
});

//DRAG TO SCROLL
let isDragging = false;
let dragStartX = 0;
let scrollStartLeft = 0;
let dragVelocity = 0;
let lastDragX = 0;
let momentumFrame = null;

track.addEventListener("mousedown", (e) => {
  isDragging = true;
  dragStartX = e.pageX;
  scrollStartLeft = track.scrollLeft;
  lastDragX = e.pageX;
  dragVelocity = 0;
  cancelAnimationFrame(momentumFrame);
  track.style.scrollBehavior = "auto";
});

document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  dragVelocity = e.pageX - lastDragX;
  lastDragX = e.pageX;
  track.scrollLeft = scrollStartLeft + (dragStartX - e.pageX);
});

document.addEventListener("mouseup", () => {
  if (!isDragging) return;
  isDragging = false;
  track.style.scrollBehavior = "smooth";
  applyMomentum(dragVelocity);
});

function applyMomentum(velocity) {
  if (Math.abs(velocity) < 1) return;
  track.scrollLeft -= velocity;
  velocity *= 0.88;
  momentumFrame = requestAnimationFrame(() => applyMomentum(velocity));
}

//VERTICAL WHEEL TO HORIZONTAL SCROLL
document.getElementById("success-stories").addEventListener(
  "wheel",
  (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      track.scrollLeft += e.deltaY * 1.4;
    }
  },
  { passive: false }
);

//TOUCH SUPPORT
let touchStartX = 0;
let touchStartLeft = 0;
let touchLastX = 0;
let touchVelocity = 0;

track.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartLeft = track.scrollLeft;
    touchLastX = touchStartX;
    touchVelocity = 0;
    cancelAnimationFrame(momentumFrame);
    track.style.scrollBehavior = "auto";
  },
  { passive: true }
);

track.addEventListener(
  "touchmove",
  (e) => {
    const currentX = e.touches[0].clientX;
    touchVelocity = currentX - touchLastX;
    touchLastX = currentX;
    track.scrollLeft = touchStartLeft + (touchStartX - currentX);
  },
  { passive: true }
);

track.addEventListener(
  "touchend",
  () => {
    track.style.scrollBehavior = "smooth";
    applyMomentum(touchVelocity);
  },
  { passive: true }
);

//REVEAL CARDS ON SCROLL
const cardRevealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const index = cards.indexOf(card);
        setTimeout(() => card.classList.add("visible"), index * 80);
        cardRevealObserver.unobserve(card);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);

cards.forEach((card) => cardRevealObserver.observe(card));

//SECTION HEADER ENTRANCE
const sectionEntranceObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("section-visible");
        sectionEntranceObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

sectionEntranceObserver.observe(document.getElementById("success-stories"));

//INIT
updateScrollState();
if (dots.length > 0) dots[0].classList.add("active");
