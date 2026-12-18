const fs = require("fs");
const path = require("path");

const PUBLIC_DIR = path.join(__dirname, "httpdocs", "public");
const PAGES = [
  "index.html",
  "about.html",
  "ai-solutions.html",
  "consultancy.html",
  "programs.html",
];

const FOOTER_SNIPPET = '  <div data-social-links class="flex justify-center gap-5 mt-4"></div>\n';
const SCRIPT_SNIPPET = '  <script src="./social-links.js?v=2" defer></script>\n';

for (const file of PAGES) {
  const filePath = path.join(PUBLIC_DIR, file);
  if (!fs.existsSync(filePath)) {
    console.warn(`[SKIP] Not found: ${filePath}`);
    continue;
  }

  let html = fs.readFileSync(filePath, "utf8");
  let changed = false;

  if (!html.includes("data-social-links")) {
    if (html.includes("</footer>")) {
      html = html.replace("</footer>", `${FOOTER_SNIPPET}</footer>`);
      changed = true;
    } else {
      console.warn(`[WARN] No </footer> tag found in ${file}; add data-social-links manually.`);
    }
  }

  if (html.includes("social-links.js")) {
    const updated = html.replace(/social-links\.js(\?v=[^"' ]*)?/g, "social-links.js?v=2");
    if (updated !== html) {
      html = updated;
      changed = true;
    }
  } else if (html.includes("</body>")) {
    html = html.replace("</body>", `${SCRIPT_SNIPPET}</body>`);
    changed = true;
  } else {
    console.warn(`[WARN] No </body> tag found in ${file}; add social-links.js script manually.`);
  }

  if (changed) {
    fs.writeFileSync(filePath, html, "utf8");
    console.log(`[UPDATED] ${file}`);
  } else {
    console.log(`[OK] Already up to date: ${file}`);
  }
}

console.log("\nDone! Next steps:");
console.log("  rm apply-social-links.js APPLY_SOCIAL_LINKS.md");
console.log('  git add "httpdocs/public/"');
console.log('  git commit -m "Update social media links (LinkedIn, X, Instagram, Discord)"');
console.log("  git push");
