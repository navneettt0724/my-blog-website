/* ==========================================================================
   NAVNEET'S JOURNAL — SITE LOGIC (Vanilla JavaScript)
   --------------------------------------------------------------------------
   Handles:
   • Rendering social links from SOCIAL_LINKS
   • Category filters, live search & blog card rendering from POSTS
   • The distraction-free reader overlay (with progress bar, focus trap,
     deep links like #thought/one-thing-at-a-time and next-note navigation)
   • Light / dark theme toggle with localStorage memory
   • Sticky header, mobile menu, scroll spy & reveal animations
   ========================================================================== */
(function () {
  "use strict";

  /* Guard: posts.js must load first. */
  if (typeof POSTS === "undefined" || typeof CATEGORIES === "undefined" || typeof SOCIAL_LINKS === "undefined") {
    console.error("Navneet's Journal: posts.js must be loaded before script.js.");
    return;
  }

  /* ------------------------------------------------------------------------
     01. CONSTANTS, STATE & SMALL HELPERS
     ------------------------------------------------------------------------ */
  const THEME_KEY = "journal-theme";
  const BASE_TITLE = document.title;
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WORDS_PER_MINUTE = 200;

  const state = {
    activeCategory: "All",
    searchQuery: "",
    activePostId: null
  };

  let isReaderOpen = false;
  let readerPushedByUs = false;
  let lastFocusedElement = null;
  let searchTimer = null;
  let toastTimer = null;
  let themeTimer = null;
  let closeTimer = null;
  let restoreFocusTimer = null;
  let progressFrame = null;

  const dom = {};

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (character) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function slugify(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .trim()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /* Turn light markdown into plain text (used for word counts & fallbacks). */
  function stripMarkdown(value) {
    return String(value || "")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/^>\s?/gm, "")
      .replace(/^[-*]\s+/gm, "")
      .replace(/^\d+\.\s+/gm, "")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* Parse "YYYY-MM-DD" as a local date (avoids UTC timezone surprises). */
  function parseDate(value) {
    const parts = String(value || "").split("-").map(Number);
    if (parts.length === 3 && parts.every(Number.isFinite)) {
      const date = new Date(parts[0], parts[1] - 1, parts[2]);
      if (!Number.isNaN(date.getTime())) return date;
    }
    return new Date();
  }

  function formatDate(date, style) {
    const options = style === "long"
      ? { month: "long", day: "numeric", year: "numeric" }
      : { month: "short", day: "numeric", year: "numeric" };
    return date.toLocaleDateString("en-US", options);
  }

  /* ------------------------------------------------------------------------
     02. NORMALISE POSTS
     Everything (sorting, reading time, slugs, search index) is derived here,
     so adding a simple post in posts.js is enough.
     ------------------------------------------------------------------------ */
  const posts = POSTS.map((post, index) => {
    const plainText = stripMarkdown(post.content);
    const words = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
    const suppliedReadTime = Number(post.readTime);
    const readTime = Number.isFinite(suppliedReadTime) && suppliedReadTime > 0
      ? Math.round(suppliedReadTime)
      : Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

    let excerpt = String(post.excerpt || "").trim();
    if (!excerpt) {
      excerpt = plainText.length > 150 ? plainText.slice(0, 150).replace(/\s+\S*$/, "") + "…" : plainText;
    }

    let slug = slugify(post.slug || post.title) || `note-${index + 1}`;

    const category = String(post.category || "Observations").trim();
    const tags = Array.isArray(post.tags) ? post.tags.join(" ") : String(post.tags || "");

    return {
      id: String(post.id || `note-${String(index + 1).padStart(3, "0")}`),
      slug,
      title: String(post.title || "Untitled note").trim(),
      category,
      categorySlug: slugify(category) || "observations",
      date: post.date,
      dateObj: parseDate(post.date),
      excerpt,
      content: String(post.content || "").trim(),
      readTime,
      searchText: [post.title, category, excerpt, plainText, tags].join(" ").toLowerCase()
    };
  }).sort((a, b) => b.dateObj - a.dateObj);

  const findPostById = (id) => posts.find((post) => post.id === id);
  const findPostBySlug = (slug) => posts.find((post) => post.slug === slug);

  /* ------------------------------------------------------------------------
     03. SOCIAL LINK ICONS & RENDERING
     ------------------------------------------------------------------------ */
  const SOCIAL_ICONS = {
    instagram:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>',
    x:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    portfolio:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>'
  };

  const ARROW_UP_RIGHT =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  function iconFor(name) {
    return SOCIAL_ICONS[name] || SOCIAL_ICONS.portfolio;
  }

  /* Friendly secondary label built from the URL, e.g. "@navneettt07". */
  function labelFor(link) {
    if (link.icon === "portfolio") return link.label || "Selected work";
    try {
      const parsed = new URL(link.url);
      const segments = parsed.pathname.split("/").filter(Boolean);
      const last = segments.length
        ? decodeURIComponent(segments[segments.length - 1])
        : parsed.hostname.replace(/^www\./, "");
      if (!last) return link.label || "";
      return link.icon === "instagram" || link.icon === "x" ? "@" + last : last;
    } catch (error) {
      return link.label || "";
    }
  }

  function renderSocialLinks() {
    if (dom.aboutSocials) {
      dom.aboutSocials.innerHTML = SOCIAL_LINKS.map((link) => {
        const label = labelFor(link);
        const accessible = `${link.name}${label ? " — " + label : ""} (opens in a new tab)`;
        return `
          <li>
            <a class="social-card" href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(accessible)}">
              <span class="social-card-icon">${iconFor(link.icon)}</span>
              <span class="social-card-text">
                <span class="social-card-name">${escapeHTML(link.name)}</span>
                <span class="social-card-handle">${escapeHTML(label)}</span>
              </span>
              <span class="social-card-arrow">${ARROW_UP_RIGHT}</span>
            </a>
          </li>`;
      }).join("");
    }

    if (dom.footerSocials) {
      dom.footerSocials.innerHTML = SOCIAL_LINKS.map((link) => {
        return `
          <li>
            <a class="footer-social" href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(link.name)} (opens in a new tab)">
              <span class="footer-social-icon">${iconFor(link.icon)}</span>
              <span>${escapeHTML(link.name)}</span>
              <svg class="footer-social-arrow" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
            </a>
          </li>`;
      }).join("");
    }

    /* Keep every Portfolio button in sync with the config object. */
    const portfolio = SOCIAL_LINKS.find((link) => link.icon === "portfolio") ||
      SOCIAL_LINKS.find((link) => /portfolio/i.test(link.name));

    if (portfolio && portfolio.url) {
      $$("[data-portfolio-link]").forEach((anchor) => {
        anchor.href = portfolio.url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      });
    }
  }

  /* ------------------------------------------------------------------------
     04. THEME TOGGLE (Light / Dark)
     ------------------------------------------------------------------------ */
  function currentTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    document.documentElement.dataset.theme = theme;
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        /* Storage can be blocked in private modes — the toggle still works. */
      }
    }
    if (dom.themeToggle) {
      const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      dom.themeToggle.setAttribute("aria-label", nextLabel);
      dom.themeToggle.setAttribute("title", nextLabel);
    }
    if (dom.themeColorMeta) {
      dom.themeColorMeta.setAttribute("content", theme === "dark" ? "#121514" : "#F4F1E8");
    }
  }

  function toggleTheme() {
    const root = document.documentElement;
    const nextTheme = currentTheme() === "dark" ? "light" : "dark";

    /* Briefly enable a colour cross-fade on every surface. */
    if (!REDUCED_MOTION) {
      root.classList.add("theme-transition");
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(() => root.classList.remove("theme-transition"), 380);
    }

    applyTheme(nextTheme, true);
  }

  function initTheme() {
    applyTheme(currentTheme(), false);

    if (dom.themeToggle) {
      dom.themeToggle.addEventListener("click", toggleTheme);
    }

    /* Follow the OS theme only while the visitor hasn't picked one manually. */
    if (window.matchMedia) {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const onSystemChange = (event) => {
        let saved = null;
        try {
          saved = localStorage.getItem(THEME_KEY);
        } catch (error) {
          saved = null;
        }
        if (!saved) applyTheme(event.matches ? "dark" : "light", false);
      };

      if (typeof media.addEventListener === "function") {
        media.addEventListener("change", onSystemChange);
      } else if (typeof media.addListener === "function") {
        media.addListener(onSystemChange);
      }
    }
  }

  /* ------------------------------------------------------------------------
     05. HEADER, MOBILE MENU & SCROLL SPY
     ------------------------------------------------------------------------ */
  function isMenuOpen() {
    return dom.mobileNav.classList.contains("is-open");
  }

  function setMenu(open) {
    dom.mobileNav.classList.toggle("is-open", open);
    dom.menuToggle.setAttribute("aria-expanded", String(open));
    dom.menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function closeMobileMenu() {
    if (isMenuOpen()) setMenu(false);
  }

  function initNavigation() {
    const setScrolled = () => dom.header.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", setScrolled, { passive: true });
    setScrolled();

    /* Highlight Thoughts / About in the navbar as they cross the viewport. */
    const navLinks = $$(".nav-link[data-nav]");
    const sections = navLinks.map((link) => document.getElementById(link.dataset.nav)).filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const active = link.dataset.nav === entry.target.id;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

      sections.forEach((section) => spy.observe(section));
    }

    dom.menuToggle.addEventListener("click", () => setMenu(!isMenuOpen()));
    $$(".mobile-nav-link").forEach((link) => link.addEventListener("click", closeMobileMenu));

    document.addEventListener("click", (event) => {
      if (isMenuOpen() && !dom.header.contains(event.target)) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isMenuOpen()) {
        setMenu(false);
        dom.menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) closeMobileMenu();
    });
  }

  /* ------------------------------------------------------------------------
     06. CATEGORY FILTERS & SEARCH
     ------------------------------------------------------------------------ */
  function renderFilters() {
    dom.categoryFilters.innerHTML = CATEGORIES.map((category) => {
      const count = category === "All"
        ? posts.length
        : posts.filter((post) => post.category === category).length;
      const active = category === state.activeCategory;

      return `
        <button class="filter-pill${active ? " is-active" : ""}" type="button" data-category="${escapeHTML(category)}" aria-pressed="${active}">
          ${escapeHTML(category)}
          <span class="pill-count" aria-hidden="true">${String(count).padStart(2, "0")}</span>
        </button>`;
    }).join("");
  }

  function setCategory(category) {
    if (!CATEGORIES.includes(category)) return;
    state.activeCategory = category;

    $$(".filter-pill", dom.categoryFilters).forEach((button) => {
      const active = button.dataset.category === category;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    renderPosts();
  }

  function clearSearch(focusInput) {
    window.clearTimeout(searchTimer);
    dom.searchInput.value = "";
    dom.clearSearch.hidden = true;
    state.searchQuery = "";
    renderPosts();
    if (focusInput) dom.searchInput.focus({ preventScroll: true });
  }

  function resetFilters() {
    window.clearTimeout(searchTimer);
    state.activeCategory = "All";
    state.searchQuery = "";
    dom.searchInput.value = "";
    dom.clearSearch.hidden = true;
    renderFilters();
    renderPosts();
    dom.searchInput.focus({ preventScroll: true });
  }

  function bindFeedEvents() {
    /* Category pills (event delegation) */
    dom.categoryFilters.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-pill");
      if (!button || !dom.categoryFilters.contains(button)) return;
      setCategory(button.dataset.category);
    });

    /* Live search (small debounce keeps typing buttery smooth) */
    dom.searchInput.addEventListener("input", () => {
      const value = dom.searchInput.value;
      dom.clearSearch.hidden = value.length === 0;
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        state.searchQuery = value.trim().toLowerCase();
        renderPosts();
      }, 110);
    });

    dom.searchInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      window.clearTimeout(searchTimer);
      state.searchQuery = dom.searchInput.value.trim().toLowerCase();
      renderPosts();
    });

    /* Fires when the native search clear (Esc) is used */
    dom.searchInput.addEventListener("search", () => {
      dom.clearSearch.hidden = dom.searchInput.value.length === 0;
      window.clearTimeout(searchTimer);
      state.searchQuery = dom.searchInput.value.trim().toLowerCase();
      renderPosts();
    });

    dom.clearSearch.addEventListener("click", () => clearSearch(true));

    /* Card clicks + empty-state buttons (event delegation) */
    dom.postsGrid.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-action]");
      if (actionButton) {
        if (actionButton.dataset.action === "clear-search") clearSearch(true);
        else if (actionButton.dataset.action === "reset-filters") resetFilters();
        return;
      }

      const cardLink = event.target.closest("a[data-post-id]");
      if (!cardLink) return;

      /* Let Ctrl/Cmd/Shift-click open the deep link in a new tab. */
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      openReader(cardLink.dataset.postId, { historyMode: "push" });
    });
  }

  function getFilteredPosts() {
    const terms = state.searchQuery.split(/\s+/).filter(Boolean);

    return posts.filter((post) => {
      if (state.activeCategory !== "All" && post.category !== state.activeCategory) return false;
      if (!terms.length) return true;
      return terms.every((term) => post.searchText.includes(term));
    });
  }

  function resultsLabel(count) {
    const total = posts.length;
    const totalText = `${total} ${total === 1 ? "note" : "notes"}`;

    if (state.activeCategory === "All" && !state.searchQuery) {
      return `Showing all ${totalText}`;
    }

    let text = `Showing ${count} of ${totalText}`;
    if (state.activeCategory !== "All") text += ` in ${state.activeCategory}`;
    if (state.searchQuery) text += ` for “${dom.searchInput.value.trim()}”`;
    return text;
  }

  function emptyStateMarkup() {
    const query = dom.searchInput.value.trim();

    if (!posts.length) {
      return `
        <div class="posts-empty">
          <div class="posts-empty-icon" aria-hidden="true">${SEARCH_ICON}</div>
          <h3>The notebook is warming up.</h3>
          <p>New thoughts are on their way. Check back soon.</p>
        </div>`;
    }

    let message;
    if (query && state.activeCategory !== "All") {
      message = `No notes match “${escapeHTML(query)}” in ${escapeHTML(state.activeCategory)}. Try another word or broaden your filters.`;
    } else if (query) {
      message = `No notes match “${escapeHTML(query)}” yet. Try a different word, or clear the search and wander again.`;
    } else {
      message = `There are no notes in ${escapeHTML(state.activeCategory)} yet. Try another category.`;
    }

    return `
      <div class="posts-empty">
        <div class="posts-empty-icon" aria-hidden="true">${SEARCH_ICON}</div>
        <h3>No notes found.</h3>
        <p>${message}</p>
        <div class="posts-empty-actions">
          ${query ? '<button class="btn btn--primary btn--small" type="button" data-action="clear-search">Clear search</button>' : ""}
          ${query || state.activeCategory !== "All" ? '<button class="btn btn--outline btn--small" type="button" data-action="reset-filters">Show all notes</button>' : ""}
        </div>
      </div>`;
  }

  const SEARCH_ICON =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>';

  /* ------------------------------------------------------------------------
     07. BLOG CARD RENDERING
     ------------------------------------------------------------------------ */
  function createPostCard(post, index, featured) {
    const number = String(index + 1).padStart(2, "0");
    const href = `#thought/${post.slug}`;
    const ariaLabel = `Read ${post.title} — ${post.category}, ${post.readTime} min read`;

    return `
      <article class="post-card${featured ? " post-card--featured" : ""}">
        ${featured ? `<span class="post-ghost" aria-hidden="true">${number}</span>` : ""}
        <a class="post-card-link" href="${href}" data-post-id="${escapeHTML(post.id)}" aria-label="${escapeHTML(ariaLabel)}">
          <div class="post-top">
            <span class="category-tag" data-cat="${post.categorySlug}">${escapeHTML(post.category)}</span>
            ${featured
              ? '<span class="featured-label">Latest note</span>'
              : `<span class="post-number" aria-hidden="true">${number}</span>`}
          </div>

          <div class="post-main">
            <h3 class="post-title">${escapeHTML(post.title)}</h3>
            <p class="post-excerpt">${escapeHTML(post.excerpt)}</p>
          </div>

          <div class="post-bottom">
            <div class="post-meta">
              <span>${formatDate(post.dateObj)}</span>
              <span class="meta-dot" aria-hidden="true"></span>
              <span>${post.readTime} min read</span>
            </div>
            <span class="post-cta" aria-hidden="true">
              <span class="post-cta-text">Read note</span>
              <span class="arrow-circle">${ARROW_UP_RIGHT}</span>
            </span>
          </div>
        </a>
      </article>`;
  }

  function renderPosts() {
    const filtered = getFilteredPosts();
    const isDefaultView = state.activeCategory === "All" && !state.searchQuery;

    if (!filtered.length) {
      dom.postsGrid.innerHTML = emptyStateMarkup();
    } else {
      dom.postsGrid.innerHTML = filtered
        .map((post, index) => createPostCard(post, index, isDefaultView && index === 0))
        .join("");
    }

    dom.resultsCount.textContent = resultsLabel(filtered.length);
  }

  function updateHeroCount() {
    if (dom.heroPostCount) {
      dom.heroPostCount.textContent = String(posts.length).padStart(2, "0");
    }
  }

  /* ------------------------------------------------------------------------
     08. ARTICLE CONTENT PARSER (lightweight, safe markdown)
     Supports: paragraphs, ## headings, ### subheadings, > quotes,
     - bullet lists, 1. numbered lists, --- dividers, **bold**, *italic*.
     All text is HTML-escaped before formatting is applied.
     ------------------------------------------------------------------------ */
  function renderInline(text) {
    return escapeHTML(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  function parseContent(rawContent) {
    const text = String(rawContent || "").replace(/\r\n?/g, "\n").trim();
    if (!text) return "";

    return text.split(/\n\s*\n/).map((rawBlock) => {
      const block = rawBlock.trim();
      if (!block) return "";

      const lines = block.split("\n").map((line) => line.trim());

      if (/^###\s+/.test(block)) {
        return `<h3>${renderInline(block.replace(/^###\s+/, "").replace(/\s*\n\s*/g, " "))}</h3>`;
      }

      if (/^##\s+/.test(block)) {
        return `<h2>${renderInline(block.replace(/^##\s+/, "").replace(/\s*\n\s*/g, " "))}</h2>`;
      }

      if (/^(-{3,}|\*{3,})$/.test(block)) {
        return "<hr>";
      }

      if (lines.every((line) => line.startsWith(">"))) {
        const quote = lines.map((line) => line.replace(/^>\s?/, "")).join(" ");
        return `<blockquote><p>${renderInline(quote)}</p></blockquote>`;
      }

      if (lines.every((line) => /^[-*]\s+/.test(line))) {
        const items = lines.map((line) => `<li>${renderInline(line.replace(/^[-*]\s+/, ""))}</li>`).join("");
        return `<ul>${items}</ul>`;
      }

      if (lines.every((line) => /^\d+\.\s+/.test(line))) {
        const items = lines.map((line) => `<li>${renderInline(line.replace(/^\d+\.\s+/, ""))}</li>`).join("");
        return `<ol>${items}</ol>`;
      }

      return `<p>${renderInline(lines.join(" "))}</p>`;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     09. READER OVERLAY
     ------------------------------------------------------------------------ */
  function setPageInert(inert) {
    $$(".site-header, #main, .site-footer, .skip-link").forEach((element) => {
      if (inert) element.setAttribute("inert", "");
      else element.removeAttribute("inert");
    });
  }

  function setHistory(mode, stateObject, hash) {
    try {
      if (mode === "push") history.pushState(stateObject, "", hash);
      else history.replaceState(stateObject, "", hash);
      return true;
    } catch (error) {
      /* Very old browsers or restricted contexts: the reader still works,
         it just won't update the address bar. */
      return false;
    }
  }

  function renderReaderContent(post) {
    dom.readerTitle.textContent = post.title;
    dom.readerExcerpt.textContent = post.excerpt;
    dom.readerBody.innerHTML = parseContent(post.content);
    dom.readerBarMeta.textContent = `${post.readTime} min read`;
    dom.readerBylineMeta.textContent = "Patna, India";
    dom.readerCopyLabel.textContent = "Copy link";

    dom.readerKicker.innerHTML = `
      <span class="category-tag" data-cat="${post.categorySlug}">${escapeHTML(post.category)}</span>
      <span class="kicker-sep" aria-hidden="true"></span>
      <span>${escapeHTML(formatDate(post.dateObj, "long"))}</span>
      <span class="kicker-sep" aria-hidden="true"></span>
      <span>${post.readTime} min read</span>`;

    /* "Next note" — cycles through all notes, always in date order */
    if (posts.length > 1) {
      const index = posts.findIndex((item) => item.id === post.id);
      const nextPost = posts[(index + 1) % posts.length];
      dom.readerNextWrap.hidden = false;
      dom.readerNext.dataset.postId = nextPost.id;
      dom.readerNextCat.textContent = nextPost.category;
      dom.readerNextTitle.textContent = nextPost.title;
      dom.readerNext.setAttribute("aria-label", `Next note: ${nextPost.title} — ${nextPost.category}, ${nextPost.readTime} min read`);
    } else {
      dom.readerNextWrap.hidden = true;
      dom.readerNext.removeAttribute("data-post-id");
    }
  }

  function updateReaderProgress() {
    const maxScroll = dom.reader.scrollHeight - dom.reader.clientHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, dom.reader.scrollTop / maxScroll)) : 0;
    dom.readerProgressBar.style.transform = `scaleX(${progress})`;
    dom.readerProgress.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
  }

  function onReaderScroll() {
    if (!isReaderOpen || progressFrame !== null) return;
    progressFrame = window.requestAnimationFrame(() => {
      updateReaderProgress();
      progressFrame = null;
    });
  }

  function openReader(postId, options) {
    const settings = options || {};
    const historyMode = settings.historyMode || "push";
    const post = findPostById(postId) || findPostBySlug(postId);
    if (!post) return;

    closeMobileMenu();

    const wasOpen = isReaderOpen;
    if (!wasOpen) {
      const active = document.activeElement;
      lastFocusedElement = active && active !== document.body ? active : null;
    }

    state.activePostId = post.id;
    isReaderOpen = true;

    setPageInert(true);
    document.body.classList.add("reader-open");
    dom.reader.hidden = false;
    dom.reader.style.scrollBehavior = "auto";

    renderReaderContent(post);
    dom.reader.scrollTop = 0;
    updateReaderProgress();
    document.title = `${post.title} — Navneet's Journal`;

    if (historyMode === "push") {
      const pushed = setHistory("push", { page: "journal", reader: post.id }, `#thought/${post.slug}`);
      readerPushedByUs = pushed;
    } else if (historyMode === "replace") {
      setHistory("replace", { page: "journal", reader: post.id }, `#thought/${post.slug}`);
    }

    if (!wasOpen) {
      /* Force a reflow so the fade/slide transition always plays. */
      void dom.reader.offsetWidth;
      dom.reader.classList.add("is-open");
    }

    dom.reader.focus({ preventScroll: true });
  }

  function hideReaderUI() {
    if (!isReaderOpen) return;
    isReaderOpen = false;
    state.activePostId = null;

    dom.reader.classList.remove("is-open");
    document.body.classList.remove("reader-open");
    setPageInert(false);
    document.title = BASE_TITLE;
    dom.readerProgressBar.style.transform = "scaleX(0)";
    dom.readerProgress.setAttribute("aria-valuenow", "0");

    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (!isReaderOpen) dom.reader.hidden = true;
    }, REDUCED_MOTION ? 0 : 320);

    /* Return keyboard focus to the card (or control) that opened the reader. */
    const focusTarget = lastFocusedElement;
    lastFocusedElement = null;
    window.clearTimeout(restoreFocusTimer);
    if (focusTarget && document.contains(focusTarget)) {
      restoreFocusTimer = window.setTimeout(() => {
        if (!isReaderOpen) focusTarget.focus({ preventScroll: true });
      }, REDUCED_MOTION ? 0 : 320);
    }
  }

  function closeReader() {
    if (!isReaderOpen) return;
    const wasPushedByUs = readerPushedByUs;
    readerPushedByUs = false;

    hideReaderUI();

    if (wasPushedByUs) {
      /* Return to the feed entry we came from — keeps scroll position intact. */
      history.back();
    } else {
      /* Deep-linked readers have no feed entry behind them, so go to the feed. */
      setHistory("replace", { page: "journal", reader: null }, "#thoughts");
      window.requestAnimationFrame(() => {
        const feed = document.getElementById("thoughts");
        if (feed) feed.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "start" });
      });
    }
  }

  function handlePopState() {
    const readerId = history.state && history.state.reader;

    if (readerId) {
      const post = findPostById(readerId);
      if (post) {
        readerPushedByUs = false;
        openReader(post.id, { historyMode: "none" });
        return;
      }
    }

    readerPushedByUs = false;
    if (isReaderOpen) hideReaderUI();
  }

  function postFromHash() {
    const match = window.location.hash.match(/^#thought\/(.+)$/);
    if (!match) return null;

    let slug = match[1];
    try {
      slug = decodeURIComponent(slug);
    } catch (error) {
      /* keep the raw slug */
    }
    return findPostBySlug(slug);
  }

  /* If someone edits the #thought/... part of the address bar while the page
     is already open, follow along without needing a full reload. */
  function handleHashChange() {
    const post = postFromHash();

    if (post) {
      if (!isReaderOpen || state.activePostId !== post.id) {
        readerPushedByUs = false;
        openReader(post.id, { historyMode: "none" });
      }
      return;
    }

    if (isReaderOpen) {
      readerPushedByUs = false;
      hideReaderUI();
    }
  }

  function initReaderRouting() {
    const post = postFromHash();
    if (post) {
      readerPushedByUs = false;
      openReader(post.id, { historyMode: "none" });
    }

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handleHashChange);
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    textarea.remove();
    return copied;
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => dom.toast.classList.remove("is-visible"), 2400);
  }

  function copyReaderLink() {
    const url = window.location.href;

    const finish = (copied) => {
      if (copied) {
        dom.readerCopyLabel.textContent = "Link copied";
        showToast("Link copied to clipboard");
        window.clearTimeout(copyReaderLink.labelTimer);
        copyReaderLink.labelTimer = window.setTimeout(() => {
          dom.readerCopyLabel.textContent = "Copy link";
        }, 2200);
      } else {
        showToast("Could not copy — use the address bar");
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(() => finish(true)).catch(() => finish(fallbackCopy(url)));
    } else {
      finish(fallbackCopy(url));
    }
  }

  function trapReaderFocus(event) {
    const focusable = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', dom.reader)
      .filter((element) => !element.hidden && element.getClientRects().length > 0);

    if (!focusable.length) {
      event.preventDefault();
      dom.reader.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey) {
      if (document.activeElement === first || document.activeElement === dom.reader) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function onGlobalKeydown(event) {
    if (!isReaderOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeReader();
      return;
    }

    if (event.key === "Tab") trapReaderFocus(event);
  }

  function bindReaderEvents() {
    dom.readerBackTop.addEventListener("click", closeReader);
    dom.readerBackBottom.addEventListener("click", closeReader);
    dom.readerCopyLink.addEventListener("click", copyReaderLink);

    dom.readerNext.addEventListener("click", () => {
      const nextId = dom.readerNext.dataset.postId;
      if (nextId) openReader(nextId, { historyMode: "replace" });
    });

    dom.reader.addEventListener("scroll", onReaderScroll, { passive: true });
    document.addEventListener("keydown", onGlobalKeydown);
  }

  /* ------------------------------------------------------------------------
     10. SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  function initReveal() {
    const items = $$("[data-reveal]");
    if (!items.length) return;

    if (REDUCED_MOTION || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });

    items.forEach((item) => {
      item.classList.add("reveal-init");
      revealObserver.observe(item);
    });
  }

  /* ------------------------------------------------------------------------
     11. BOOTSTRAP
     ------------------------------------------------------------------------ */
  function cacheDom() {
    dom.header = $("#siteHeader");
    dom.menuToggle = $("#menuToggle");
    dom.mobileNav = $("#mobileNav");
    dom.themeToggle = $("#themeToggle");
    dom.themeColorMeta = $("#themeColorMeta");
    dom.heroPostCount = $("#heroPostCount");
    dom.categoryFilters = $("#categoryFilters");
    dom.searchInput = $("#searchInput");
    dom.clearSearch = $("#clearSearch");
    dom.resultsCount = $("#resultsCount");
    dom.postsGrid = $("#postsGrid");
    dom.aboutSocials = $("#aboutSocials");
    dom.footerSocials = $("#footerSocials");
    dom.currentYear = $("#currentYear");

    dom.reader = $("#reader");
    dom.readerProgress = $("#readerProgress");
    dom.readerProgressBar = $("#readerProgressBar");
    dom.readerBarMeta = $("#readerBarMeta");
    dom.readerKicker = $("#readerKicker");
    dom.readerTitle = $("#readerTitle");
    dom.readerExcerpt = $("#readerExcerpt");
    dom.readerBylineMeta = $("#readerBylineMeta");
    dom.readerBody = $("#readerBody");
    dom.readerBackTop = $("#readerBackTop");
    dom.readerBackBottom = $("#readerBackBottom");
    dom.readerCopyLink = $("#readerCopyLink");
    dom.readerCopyLabel = $("#readerCopyLabel");
    dom.readerNext = $("#readerNext");
    dom.readerNextWrap = dom.readerNext.closest(".reader-next-wrap");
    dom.readerNextCat = $("#readerNextCat");
    dom.readerNextTitle = $("#readerNextTitle");
    dom.toast = $("#toast");
  }

  function init() {
    cacheDom();

    if (!dom.header || !dom.postsGrid || !dom.reader) return;

    /* Use "All" even if posts.js categories were edited unexpectedly. */
    if (!CATEGORIES.includes(state.activeCategory)) state.activeCategory = CATEGORIES[0] || "All";

    renderSocialLinks();
    initTheme();
    initNavigation();
    renderFilters();
    bindFeedEvents();
    renderPosts();
    updateHeroCount();
    initReveal();
    bindReaderEvents();
    initReaderRouting();

    if (dom.currentYear) dom.currentYear.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
