/**
 * app.js
 * -----------------------------------------------------------------------
 * All rendering + interaction logic for the Government Schemes module.
 * Reads from SCHEME_DATA / DEFAULT_FARMER_PROFILE (data.js). Nothing here
 * calls an external API — when a backend exists, replace the SCHEME_DATA
 * reference below with a fetch() to /api/schemes and re-render on load.
 * -----------------------------------------------------------------------
 */

const state = {
  profile: { ...DEFAULT_FARMER_PROFILE },
  query: "",
  activeType: "all" // "all" | "central" | "state" | "crop"
};

const TYPE_LABEL = { central: "Central Scheme", state: "State Scheme", crop: "Crop-Specific" };

/* ---------------------------- icon helpers ---------------------------- */

const icon = {
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  warn: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/></svg>`,
  cross: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  star: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.9 5.9 21.1l1.4-6.8-5.1-4.7 6.9-.8L12 2.5z"/></svg>`,
  external: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  grainFull: `<svg width="12" height="18" viewBox="0 0 12 18" fill="none"><path d="M6 1c3 3.5 5 6.7 5 9.5A5 5 0 0 1 1 10.5C1 7.7 3 4.5 6 1z" fill="var(--green-deep)"/><line x1="6" y1="11" x2="6" y2="17" stroke="var(--green-deep)" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  grainVerify: `<svg width="12" height="18" viewBox="0 0 12 18" fill="none"><path d="M6 1c3 3.5 5 6.7 5 9.5A5 5 0 0 1 1 10.5C1 7.7 3 4.5 6 1z" fill="var(--warn)" fill-opacity="0.35"/><line x1="6" y1="11" x2="6" y2="17" stroke="var(--warn)" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  grainEmpty: `<svg width="12" height="18" viewBox="0 0 12 18" fill="none"><path d="M6 1c3 3.5 5 6.7 5 9.5A5 5 0 0 1 1 10.5C1 7.7 3 4.5 6 1z" fill="none" stroke="var(--ink-faint)" stroke-width="1.3"/><line x1="6" y1="11" x2="6" y2="17" stroke="var(--ink-faint)" stroke-width="1.4" stroke-linecap="round"/></svg>`
};

/* ------------------------- eligibility engine -------------------------- */

/**
 * Compares a scheme's eligibility rules against the current farmer profile.
 * Returns an array of { label, status } where status is
 * "matched" | "verify" | "unmatched", plus a summary count.
 */
function evaluateEligibility(scheme, profile) {
  const rules = scheme.eligibility;
  const checks = [];

  // State
  const stateOk = rules.states.includes("All India") || rules.states.includes(profile.state);
  checks.push({ label: stateOk ? "State matched" : `Not available in ${profile.state}`, status: stateOk ? "matched" : "unmatched" });

  // Farmer category
  const categoryOk = rules.categories.includes("All") || rules.categories.includes(profile.category);
  checks.push({ label: categoryOk ? "Farmer category matched" : "Farmer category not covered", status: categoryOk ? "matched" : "unmatched" });

  // Land size
  const landOk = profile.landSizeAcres >= rules.landSize.min && profile.landSizeAcres <= rules.landSize.max;
  checks.push({ label: landOk ? "Land criteria matched" : "Land size outside scheme limit", status: landOk ? "matched" : "unmatched" });

  // Crop (only relevant if scheme restricts by crop)
  if (!rules.crops.includes("All")) {
    const cropOk = rules.crops.includes(profile.crop);
    checks.push({ label: cropOk ? `Crop matched (${profile.crop})` : `Not listed for ${profile.crop}`, status: cropOk ? "matched" : "unmatched" });
  }

  // Verification note downgrades one matched item to "verify" status,
  // since some criteria (e.g. Aadhaar-seeded land records) can't be
  // confirmed automatically from profile data alone.
  if (rules.verifyNote) {
    checks.push({ label: rules.verifyNote, status: "verify" });
  }

  const matched = checks.filter(c => c.status === "matched").length;
  const verify = checks.filter(c => c.status === "verify").length;
  const total = checks.length;

  return { checks, matched, verify, total, score: matched + verify * 0.5 };
}

/* ------------------------------ filtering ------------------------------ */

function getFilteredSchemes() {
  const q = state.query.trim().toLowerCase();

  return SCHEME_DATA.filter(scheme => {
    if (state.activeType !== "all" && scheme.type !== state.activeType) return false;

    if (!q) return true;
    const haystack = [
      scheme.name,
      scheme.shortDescription,
      scheme.benefitSummary,
      ...scheme.eligibility.crops
    ].join(" ").toLowerCase();
    return haystack.includes(q);
  });
}

function getRecommended(schemes) {
  return [...schemes]
    .map(s => ({ scheme: s, evalResult: evaluateEligibility(s, state.profile) }))
    .filter(r => r.evalResult.matched === r.evalResult.total - (r.evalResult.verify))
    .sort((a, b) => b.evalResult.score - a.evalResult.score)
    .slice(0, 3)
    .map(r => r.scheme);
}

/* ------------------------------ rendering ------------------------------- */

function grainMeterHTML(evalResult) {
  const stalks = [];
  for (let i = 0; i < evalResult.matched; i++) stalks.push(icon.grainFull);
  for (let i = 0; i < evalResult.verify; i++) stalks.push(icon.grainVerify);
  const empty = evalResult.total - evalResult.matched - evalResult.verify;
  for (let i = 0; i < empty; i++) stalks.push(icon.grainEmpty);

  const isFull = evalResult.matched === evalResult.total;
  const isPartial = !isFull && evalResult.matched > 0;
  const labelClass = isFull ? "is-full" : isPartial ? "is-partial" : "";
  const labelText = isFull ? "Fully matches your profile" : `${evalResult.matched}/${evalResult.total} criteria matched`;

  return `
    <div class="grain-meter">
      <div class="grain-meter__stalks">${stalks.join("")}</div>
      <span class="grain-meter__label ${labelClass}">${labelText}</span>
    </div>
  `;
}

function eligibilityListHTML(checks) {
  return `
    <ul class="eligibility-list">
      ${checks.map(c => `
        <li class="${c.status === "matched" ? "matched" : c.status === "verify" ? "verify" : "unmatched"}">
          ${c.status === "matched" ? icon.check : c.status === "verify" ? icon.warn : icon.cross}
          <span>${c.label}</span>
        </li>
      `).join("")}
    </ul>
  `;
}

function schemeCardHTML(scheme) {
  const evalResult = evaluateEligibility(scheme, state.profile);
  return `
    <article class="scheme-card" data-id="${scheme.id}">
      <div class="scheme-card__top">
        <h3 class="scheme-card__name">${scheme.name}</h3>
        <span class="badge badge--${scheme.type}">${TYPE_LABEL[scheme.type]}</span>
      </div>
      <p class="scheme-card__desc">${scheme.shortDescription}</p>
      <div class="scheme-card__benefit">
        <p class="label">Benefit</p>
        <p class="value">${scheme.benefitSummary}*</p>
      </div>
      ${grainMeterHTML(evalResult)}
      ${eligibilityListHTML(evalResult.checks)}
      <div class="scheme-card__footer">
        <button class="btn btn--primary" data-view-details="${scheme.id}">View Details</button>
      </div>
    </article>
  `;
}

function renderProfileChip() {
  const p = state.profile;
  return `${p.state} • ${p.landSizeAcres} Acres • ${p.category} • ${p.crop}`;
}

function renderCounts(schemes) {
  const counts = { all: SCHEME_DATA.length, central: 0, state: 0, crop: 0 };
  SCHEME_DATA.forEach(s => counts[s.type]++);
  document.querySelectorAll(".tab").forEach(tab => {
    const type = tab.dataset.type;
    tab.querySelector(".count").textContent = counts[type];
  });
}

function render() {
  const filtered = getFilteredSchemes();
  const recommended = getRecommended(filtered);
  const recommendedIds = new Set(recommended.map(s => s.id));
  const rest = filtered.filter(s => !recommendedIds.has(s.id));

  // Recommended band
  const recBand = document.getElementById("recommendedBand");
  if (recommended.length === 0) {
    recBand.style.display = "none";
  } else {
    recBand.style.display = "";
    document.getElementById("recommendedProfileChip").textContent = renderProfileChip();
    document.getElementById("recommendedGrid").innerHTML = recommended.map(schemeCardHTML).join("");
  }

  // All results
  const grid = document.getElementById("resultsGrid");
  const emptyState = document.getElementById("emptyState");
  const resultsHeading = document.getElementById("resultsHeading");

  resultsHeading.textContent = state.activeType === "all"
    ? "All Schemes"
    : TYPE_LABEL[state.activeType] + "s";

  if (rest.length === 0 && recommended.length === 0) {
    grid.innerHTML = "";
    emptyState.style.display = "";
  } else if (rest.length === 0) {
    grid.innerHTML = "";
    emptyState.style.display = "none";
  } else {
    emptyState.style.display = "none";
    grid.innerHTML = rest.map(schemeCardHTML).join("");
  }

  renderCounts(filtered);
}

/* -------------------------------- modal --------------------------------- */

function openModal(schemeId) {
  const scheme = SCHEME_DATA.find(s => s.id === schemeId);
  if (!scheme) return;
  const evalResult = evaluateEligibility(scheme, state.profile);

  document.getElementById("modalBody").innerHTML = `
    <div class="modal__badge-row">
      <span class="badge badge--${scheme.type}">${TYPE_LABEL[scheme.type]}</span>
    </div>
    <h2>${scheme.name}</h2>
    <p class="modal__dept">${scheme.department}</p>

    <div class="modal-section">
      <h3>Objective</h3>
      <p>${scheme.objective}</p>
    </div>

    <div class="modal-section">
      <h3>Benefits</h3>
      <div class="modal__benefit">
        <div class="value">${scheme.benefitSummary}*</div>
        <p style="margin-top:6px;">${scheme.benefitDetail}</p>
      </div>
    </div>

    <div class="modal-section">
      <h3>Eligibility for your profile</h3>
      ${grainMeterHTML(evalResult)}
      <div style="height:8px;"></div>
      ${eligibilityListHTML(evalResult.checks)}
    </div>

    <div class="modal-section">
      <h3>Required Documents</h3>
      <ul>${scheme.documents.map(d => `<li>${d}</li>`).join("")}</ul>
    </div>

    <div class="modal-section">
      <h3>Application Process</h3>
      <p>${scheme.applicationProcess}</p>
    </div>

    <div class="modal-section">
      <div class="modal__note">
        ${icon.warn}
        <span>${scheme.importantNotes}</span>
      </div>
    </div>

    <a class="btn btn--apply" href="${scheme.officialUrl}" target="_blank" rel="noopener noreferrer">
      Apply Now on Official Portal ${icon.external}
    </a>
  `;

  document.getElementById("modalOverlay").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("modalOverlay").hidden = true;
  document.body.style.overflow = "";
}

/* ------------------------------- wiring --------------------------------- */

function populateFilterOptions() {
  const stateSelect = document.getElementById("filterState");
  INDIAN_STATES.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    stateSelect.appendChild(opt);
  });
  stateSelect.value = state.profile.state;

  const categorySelect = document.getElementById("filterCategory");
  FARMER_CATEGORIES.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    categorySelect.appendChild(opt);
  });
  categorySelect.value = state.profile.category;

  const cropSelect = document.getElementById("filterCrop");
  CROPS.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    cropSelect.appendChild(opt);
  });
  cropSelect.value = state.profile.crop;

  const landSelect = document.getElementById("filterLand");
  LAND_SIZE_BUCKETS.forEach(b => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = b.label;
    landSelect.appendChild(opt);
  });
  const currentBucket = LAND_SIZE_BUCKETS.find(b => state.profile.landSizeAcres >= b.min && state.profile.landSizeAcres <= b.max);
  if (currentBucket) landSelect.value = currentBucket.id;
}

function init() {
  populateFilterOptions();
  render();

  document.getElementById("searchInput").addEventListener("input", e => {
    state.query = e.target.value;
    render();
  });

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      state.activeType = tab.dataset.type;
      render();
    });
  });

  document.getElementById("filterState").addEventListener("change", e => {
    state.profile.state = e.target.value;
    render();
  });

  document.getElementById("filterCategory").addEventListener("change", e => {
    state.profile.category = e.target.value;
    render();
  });

  document.getElementById("filterCrop").addEventListener("change", e => {
    state.profile.crop = e.target.value;
    render();
  });

  document.getElementById("filterLand").addEventListener("change", e => {
    const bucket = LAND_SIZE_BUCKETS.find(b => b.id === e.target.value);
    if (bucket) {
      // use the midpoint of the bucket (capped for the open-ended ">5 acres" case)
      state.profile.landSizeAcres = bucket.max === Infinity ? bucket.min + 2 : (bucket.min + bucket.max) / 2;
    }
    render();
  });

  document.body.addEventListener("click", e => {
    const trigger = e.target.closest("[data-view-details]");
    if (trigger) openModal(trigger.dataset.viewDetails);
  });

  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("modalOverlay").addEventListener("click", e => {
    if (e.target.id === "modalOverlay") closeModal();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeModal();
  });
}

document.addEventListener("DOMContentLoaded", init);
