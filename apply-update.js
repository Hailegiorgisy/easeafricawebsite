const fs = require("fs");
const path = require("path");

const PUBLIC_DIR = path.join(__dirname, "httpdocs", "public");
const INDEX_PATH = path.join(PUBLIC_DIR, "index.html");
const LOGO_PATH = path.join(PUBLIC_DIR, "Ease Africa_files", "easeafrica-logo.png");

const ACHIEVEMENTS_SECTION = `
  <!-- First Section: Animated Green & Gold Achievements Banner -->
  <section id="achievements" class="achievements-banner py-6" aria-label="EASE AFRICA achievements and impact">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-[11px] font-bold uppercase tracking-widest text-amber-200">Proven Impact &amp; Milestones</span>
        <span class="text-[11px] font-semibold text-amber-300">ACSO Reg. No. 6510 · Ethiopia</span>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div class="achievement-card achievement-card--gold rounded-xl border p-3.5 text-center shadow-md" style="--stagger:0;">
          <div class="text-xl sm:text-2xl font-extrabold text-[#0f4044]" data-count-target="100000" data-count-prefix="$" data-count-suffix="+">$100,000+</div>
          <div class="text-[11px] font-bold text-amber-900 mt-0.5">Generated</div>
        </div>
        <div class="achievement-card achievement-card--green rounded-xl border p-3.5 text-center shadow-md" style="--stagger:1;">
          <div class="text-xl sm:text-2xl font-extrabold text-amber-300" data-count-target="200000" data-count-suffix="+">200,000+</div>
          <div class="text-[11px] font-semibold text-emerald-100 mt-0.5">People Reached</div>
        </div>
        <div class="achievement-card achievement-card--gold rounded-xl border p-3.5 text-center shadow-md" style="--stagger:2;">
          <div class="text-xl sm:text-2xl font-extrabold text-[#0f4044]" data-count-target="6000" data-count-suffix="+">6,000+</div>
          <div class="text-[11px] font-bold text-amber-900 mt-0.5">Providers Addressed</div>
        </div>
        <div class="achievement-card achievement-card--green rounded-xl border p-3.5 text-center shadow-md" style="--stagger:3;">
          <div class="text-xl sm:text-2xl font-extrabold text-amber-300" data-count-target="12">12</div>
          <div class="text-[11px] font-semibold text-emerald-100 mt-0.5">Scholarly Outputs</div>
        </div>
        <div class="achievement-card achievement-card--gold rounded-xl border p-3.5 text-center shadow-md" style="--stagger:4;">
          <div class="text-xl sm:text-2xl font-extrabold text-[#0f4044]" data-count-target="400" data-count-suffix="+">400+</div>
          <div class="text-[11px] font-bold text-amber-900 mt-0.5">Social Campaigns</div>
        </div>
        <div class="achievement-card achievement-card--green rounded-xl border p-3.5 text-center shadow-md" style="--stagger:5;">
          <div class="text-xl sm:text-2xl font-extrabold text-amber-300" data-count-target="20" data-count-suffix="+">20+</div>
          <div class="text-[11px] font-semibold text-emerald-100 mt-0.5">Digital Solutions</div>
        </div>
        <div class="achievement-card achievement-card--gold rounded-xl border p-3.5 text-center shadow-md col-span-2 sm:col-span-1" style="--stagger:6;">
          <div class="text-xl sm:text-2xl font-extrabold text-[#0f4044]" data-count-target="3" data-count-suffix=" AI CDSS">3 AI CDSS</div>
          <div class="text-[11px] font-bold text-amber-900 mt-0.5">Under Review</div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2">
        <span class="partner-badge">Addis Ababa University (AAU)</span>
        <span class="partner-badge">AACAHB Pre-MoU</span>
        <span class="partner-badge">Victory College of Health Science</span>
        <span class="partner-badge">5 Gambella Refugee Camps</span>
        <span class="partner-badge">Ethio Telecom IVR Bridge</span>
      </div>
    </div>
  </section>
`;

// 1. Confirm updated logo file is in place
if (fs.existsSync(LOGO_PATH)) {
  const stats = fs.statSync(LOGO_PATH);
  console.log(`[OK] Updated logo present: ${LOGO_PATH} (${Math.round(stats.size / 1024)} KB)`);
} else {
  console.warn(`[WARN] Logo file not found at ${LOGO_PATH}. Make sure you unzipped into the repo root.`);
}

// 2. Ensure Proven Impact & Milestones is present in index.html
if (fs.existsSync(INDEX_PATH)) {
  let indexHtml = fs.readFileSync(INDEX_PATH, "utf8");
  const hasAchievements =
    indexHtml.includes('id="achievements"') ||
    indexHtml.includes("Proven Impact &amp; Milestones") ||
    indexHtml.includes("Proven Impact & Milestones");

  if (hasAchievements) {
    console.log('[OK] "Proven Impact & Milestones" is already present in index.html.');
  } else if (indexHtml.includes("</header>")) {
    indexHtml = indexHtml.replace("</header>", `</header>\n${ACHIEVEMENTS_SECTION}`);
    fs.writeFileSync(INDEX_PATH, indexHtml, "utf8");
    console.log('[FIXED] Reinstated "Proven Impact & Milestones" section right after </header> in index.html.');
  } else if (/<body[^>]*>/i.test(indexHtml)) {
    indexHtml = indexHtml.replace(/<body[^>]*>/i, (match) => `${match}\n${ACHIEVEMENTS_SECTION}`);
    fs.writeFileSync(INDEX_PATH, indexHtml, "utf8");
    console.log('[FIXED] Reinstated "Proven Impact & Milestones" section at top of <body> in index.html.');
  } else {
    console.warn("[WARN] Could not locate </header> or <body> in index.html; please paste the section manually.");
  }
} else {
  console.warn(`[WARN] ${INDEX_PATH} not found.`);
}

// 3. Bust browser cache for easeafrica-logo.png across all public HTML files
if (fs.existsSync(PUBLIC_DIR)) {
  const htmlFiles = fs.readdirSync(PUBLIC_DIR).filter((f) => f.toLowerCase().endsWith(".html"));
  for (const file of htmlFiles) {
    const filePath = path.join(PUBLIC_DIR, file);
    const original = fs.readFileSync(filePath, "utf8");
    const updated = original.replace(/easeafrica-logo\.png(\?v=[^"' ]*)?/g, "easeafrica-logo.png?v=2");
    if (updated !== original) {
      fs.writeFileSync(filePath, updated, "utf8");
      console.log(`[UPDATED] Cache-busted logo link (?v=2) in ${file}`);
    } else {
      console.log(`[SKIP] No logo update needed in ${file}`);
    }
  }
}

console.log("\nAll done! Next steps:");
console.log("  rm apply-update.js README_UPDATE.md");
console.log('  git add .gitignore "httpdocs/public/"');
console.log('  git commit -m "Reinstate Proven Impact section and apply updated logo"');
console.log("  git push");
