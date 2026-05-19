// ProfileSEO Chrome Extension — Profile Scrape + Keyword Highlighting
// Injected on: https://www.malt.fr/profile/*

(async () => {
  const { STORAGE_KEYS, MESSAGE_TYPES } = PROFILESEO_CONFIG;

  // ============================================================
  // PART 1: Profile scraping (same logic as bookmarklet)
  // ============================================================

  function scrapeProfile() {
    const doc = document;
    const profileData = {
      scrapedAt: new Date().toISOString(),
      url: window.location.href,
    };

    // Name
    const nameEl =
      doc.querySelector('h1[class*="name"]') ||
      doc.querySelector('[data-testid="profile-name"]') ||
      doc.querySelector("h1");
    if (nameEl) profileData.name = nameEl.textContent.trim();

    // Title/headline
    const titleEl =
      doc.querySelector('[class*="headline"]') ||
      doc.querySelector('[class*="title"]') ||
      doc.querySelector('[data-testid="profile-title"]');
    if (titleEl) profileData.headline = titleEl.textContent.trim();
    if (!profileData.headline && nameEl && nameEl.nextElementSibling) {
      profileData.headline = nameEl.nextElementSibling.textContent.trim();
    }

    // Profile image
    const imgEl =
      doc.querySelector('img[class*="avatar"]') ||
      doc.querySelector('img[class*="profile"]') ||
      doc.querySelector('[data-testid="profile-avatar"] img');
    if (imgEl) profileData.image = imgEl.src;

    // Rate
    const rateText = doc.body.textContent.match(/(\d[\d\s]*)\s*€\s*\/\s*jour/);
    if (rateText) profileData.dailyRate = rateText[1].replace(/\s/g, "");

    // Location
    const locEl = doc.querySelector('[class*="location"]');
    if (locEl) profileData.location = locEl.textContent.trim();

    // Experience years
    const expMatch = doc.body.textContent.match(/(\d+\s*ans?\s*(?:et\s*\+)?)/i);
    if (expMatch) profileData.experience = expMatch[1].trim();

    // Response rate & time
    const respRateMatch = doc.body.textContent.match(/Taux de réponse\s*(\d+%)/);
    if (respRateMatch) profileData.responseRate = respRateMatch[1];
    const respTimeMatch = doc.body.textContent.match(/Temps de réponse\s*(\S+)/);
    if (respTimeMatch) profileData.responseTime = respTimeMatch[1];

    // Bio — Malt frequently injects notification banners (e.g. "Vous avez
    // gagné N points Super Malter") above the actual bio. Reject those, then
    // pick the longest plausible paragraph in the section.
    const isLikelyBioNoise = (t) => {
      if (!t || t.length < 60) return true;
      const noise = [
        "Super Malter",
        "Vous avez gagné",
        "points",
        "Disponibilité confirmée",
        "Recommandation externe",
        "Taux de réponse",
        "Temps de réponse",
      ];
      return noise.some((n) => t.includes(n)) && t.length < 250;
    };
    const bioSection = Array.from(doc.querySelectorAll("section, div")).find(
      (el) =>
        el.textContent.includes("en quelques mots") ||
        el.textContent.includes("À propos")
    );
    if (bioSection) {
      const candidates = Array.from(
        bioSection.querySelectorAll("p, [class*='description'], [class*='bio']")
      )
        .map((el) => el.textContent.trim())
        .filter((t) => !isLikelyBioNoise(t))
        .sort((a, b) => b.length - a.length);
      if (candidates[0]) {
        profileData.bio = candidates[0].slice(0, 3000);
      } else {
        const fullText = bioSection.textContent.trim();
        const headingEnd = fullText.indexOf("\n");
        const fallback =
          headingEnd > 0 ? fullText.slice(headingEnd).trim() : "";
        if (fallback && !isLikelyBioNoise(fallback)) {
          profileData.bio = fallback.slice(0, 3000);
        }
      }
    }

    // Skills — collect candidates from both primary selectors and the
    // "Compétences clés" section, then filter + dedupe. The primary selectors
    // can match overlapping nodes (and sometimes a parent whose textContent
    // is a concatenation of every skill), so a single shape (length window +
    // Set dedup) is applied uniformly.
    const skillCandidates = [];
    doc
      .querySelectorAll(
        '[class*="skill"] a, [class*="competenc"] a, [class*="tag"] a, [data-testid*="skill"]'
      )
      .forEach((el) => skillCandidates.push(el.textContent.trim()));
    const skillSection = Array.from(doc.querySelectorAll("section, div")).find(
      (el) => el.textContent.includes("Compétences clés")
    );
    if (skillSection) {
      skillSection
        .querySelectorAll("span, a, li")
        .forEach((el) => skillCandidates.push(el.textContent.trim()));
    }
    const isSkillCandidate = (t) =>
      t &&
      t.length > 1 &&
      t.length < 60 &&
      !t.includes("\n") &&
      !t.includes("Compétences") &&
      !t.includes("Afficher") &&
      !/^\d+$/.test(t);
    profileData.skills = Array.from(
      new Set(skillCandidates.filter(isSkillCandidate))
    );

    // Domains of expertise
    const domainSection = Array.from(doc.querySelectorAll("section, div")).find(
      (el) => el.textContent.includes("Domaines d'expertise")
    );
    if (domainSection) {
      const domainTags = domainSection.querySelectorAll("span, a, li");
      profileData.domains = Array.from(domainTags)
        .map((el) => el.textContent.trim())
        .filter(
          (t) =>
            t.length > 2 &&
            t.length < 80 &&
            !t.includes("Domaines") &&
            !t.includes("expertise")
        );
    }

    // Languages
    const langSection = Array.from(doc.querySelectorAll("section, div")).find(
      (el) => el.textContent.includes("Langues")
    );
    if (langSection) {
      const langItems = langSection.querySelectorAll("li, div > div");
      const langs = [];
      for (const item of langItems) {
        const text = item.textContent.trim();
        if (
          text.includes("Bilingue") ||
          text.includes("Capacité") ||
          text.includes("natif")
        ) {
          langs.push(text);
        }
      }
      if (langs.length > 0) profileData.languages = langs;
    }

    // Availability
    if (doc.body.textContent.includes("Disponibilité confirmée")) {
      profileData.availability = "confirmed";
    }

    // Malt projects count
    const reviewsMatch = doc.body.textContent.match(/(\d+)\s*projets?\s*sur\s*Malt/);
    if (reviewsMatch) profileData.maltProjects = parseInt(reviewsMatch[1]);

    // External recommendations
    const recoMatch = doc.body.textContent.match(
      /(\d+)\s*recommandations?\s*externes?/
    );
    if (recoMatch) profileData.externalRecommendations = parseInt(recoMatch[1]);

    // JSON-LD structured data
    const jsonLdEl = doc.querySelector('script[type="application/ld+json"]');
    if (jsonLdEl) {
      try {
        profileData.jsonLd = JSON.parse(jsonLdEl.textContent);
      } catch (e) {
        // ignore
      }
    }

    return profileData;
  }

  // Local-only sync: write to chrome.storage. No backend, no POST.
  async function syncProfile() {
    const profileData = scrapeProfile();
    try {
      // Read current profile to append to history
      const prev = await chrome.storage.local.get([STORAGE_KEYS.profile, STORAGE_KEYS.history]);
      const history = Array.isArray(prev[STORAGE_KEYS.history]) ? prev[STORAGE_KEYS.history] : [];
      if (prev[STORAGE_KEYS.profile]) {
        history.unshift({
          scrapedAt: prev[STORAGE_KEYS.profile].scrapedAt,
          profile: prev[STORAGE_KEYS.profile],
        });
      }
      await chrome.storage.local.set({
        [STORAGE_KEYS.profile]: profileData,
        [STORAGE_KEYS.lastSync]: new Date().toISOString(),
        [STORAGE_KEYS.history]: history.slice(0, 10),
      });
      console.log("ProfileSEO: profile saved locally.");
    } catch (err) {
      console.warn("ProfileSEO: local profile save failed:", err);
    }
  }

  // ============================================================
  // PART 2: Keyword highlighting
  // ============================================================

  const HIGHLIGHT_CLASS = "profileseo-kw-highlight";
  const HIGHLIGHT_STYLE = `
    .${HIGHLIGHT_CLASS} {
      background: rgba(134, 59, 255, 0.15);
      border-bottom: 2px solid #863bff;
      border-radius: 2px;
      padding: 0 2px;
      cursor: help;
      position: relative;
    }
    .${HIGHLIGHT_CLASS}:hover::after {
      content: attr(data-kw-info);
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      background: #1e1b4b;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      white-space: nowrap;
      z-index: 999999;
      pointer-events: none;
    }
  `;

  function injectHighlightStyles() {
    if (document.getElementById("profileseo-kw-styles")) return;
    const style = document.createElement("style");
    style.id = "profileseo-kw-styles";
    style.textContent = HIGHLIGHT_STYLE;
    document.head.appendChild(style);
  }

  function removeHighlights() {
    const highlights = document.querySelectorAll("." + HIGHLIGHT_CLASS);
    for (const el of highlights) {
      const parent = el.parentNode;
      parent.replaceChild(document.createTextNode(el.textContent), el);
      parent.normalize();
    }
  }

  function highlightKeywords(keywords) {
    if (!keywords || keywords.length === 0) return;

    injectHighlightStyles();

    // Build regex from keywords (escape special chars, case insensitive)
    const escaped = keywords.map((kw) => ({
      term: kw.term,
      pattern: kw.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      hits: kw.impressions || kw.nbHits || 0,
      position: kw.position || kw.averagePosition || "-",
    }));

    const combinedPattern = escaped.map((k) => `(${k.pattern})`).join("|");
    const regex = new RegExp(combinedPattern, "gi");

    // Walk text nodes in the main content area (avoid nav, header, footer)
    const contentArea =
      document.querySelector("main") ||
      document.querySelector('[class*="profile"]') ||
      document.body;

    const walker = document.createTreeWalker(
      contentArea,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          // Skip scripts, styles, and our own highlights
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT")
            return NodeFilter.FILTER_REJECT;
          if (parent.classList.contains(HIGHLIGHT_CLASS))
            return NodeFilter.FILTER_REJECT;
          if (node.textContent.trim().length === 0)
            return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    for (const textNode of textNodes) {
      const text = textNode.textContent;
      if (!regex.test(text)) continue;
      regex.lastIndex = 0;

      const frag = document.createDocumentFragment();
      let lastIndex = 0;
      let match;

      while ((match = regex.exec(text)) !== null) {
        // Add text before match
        if (match.index > lastIndex) {
          frag.appendChild(
            document.createTextNode(text.slice(lastIndex, match.index))
          );
        }

        // Find which keyword matched
        const matchedText = match[0];
        const kwData = escaped.find(
          (k) => k.term.toLowerCase() === matchedText.toLowerCase()
        );

        // Create highlight span
        const span = document.createElement("span");
        span.className = HIGHLIGHT_CLASS;
        span.textContent = matchedText;
        if (kwData) {
          span.setAttribute(
            "data-kw-info",
            `${kwData.term} — ${kwData.hits} recherches, pos. ${kwData.position}`
          );
        }
        frag.appendChild(span);

        lastIndex = regex.lastIndex;
      }

      // Add remaining text
      if (lastIndex < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex)));
      }

      textNode.parentNode.replaceChild(frag, textNode);
    }
  }

  // --- Init ---

  // Check if highlighting is enabled and auto-sync profile.
  const storage = await chrome.storage.local.get([
    STORAGE_KEYS.highlightEnabled,
    STORAGE_KEYS.stats,
  ]);

  // Always auto-sync — no auth, no API key. Local-only.
  syncProfile();

  // Apply keyword highlighting if enabled and we have keywords from a prior dashboard sync
  const cachedKeywords = storage[STORAGE_KEYS.stats]?.keywords;
  if (
    storage[STORAGE_KEYS.highlightEnabled] !== false &&
    Array.isArray(cachedKeywords) &&
    cachedKeywords.length > 0
  ) {
    highlightKeywords(cachedKeywords);
  }

  // Listen for toggle messages from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "TOGGLE_HIGHLIGHTS") {
      if (message.enabled) {
        const kws = message.keywords || [];
        highlightKeywords(kws);
      } else {
        removeHighlights();
      }
      sendResponse({ ok: true });
    }
    if (message.type === MESSAGE_TYPES.TRIGGER_SYNC) {
      syncProfile().then(() => sendResponse({ ok: true }));
      return true;
    }
  });
})();
