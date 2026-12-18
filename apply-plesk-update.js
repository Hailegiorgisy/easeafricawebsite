const fs = require("fs");
const path = require("path");

const PAGES = [
  "index.html",
  "about.html",
  "ai-solutions.html",
  "consultancy.html",
  "programs.html",
];

// Auto-detect Plesk layout whether run inside /httpdocs, repo root, or /httpdocs/public
function findPaths() {
  const candidates = [
    { appRoot: __dirname, publicDir: path.join(__dirname, "public") },
    { appRoot: path.join(__dirname, "httpdocs"), publicDir: path.join(__dirname, "httpdocs", "public") },
    { appRoot: path.dirname(__dirname), publicDir: __dirname },
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.join(c.publicDir, "index.html"))) return c;
  }
  return null;
}

const found = findPaths();
if (!found) {
  console.error("[ERROR] Could not locate public/index.html. Unzip this archive inside /httpdocs (Plesk Application Root) and run: node apply-plesk-update.js");
  process.exit(1);
}

const { appRoot, publicDir } = found;
console.log(`[INFO] Detected Application Root: ${appRoot}`);
console.log(`[INFO] Detected Document Root:    ${publicDir}`);

// 1. Ensure social-links.js is placed in the active Document Root (/httpdocs/public)
const bundledSocial = path.join(__dirname, "public", "social-links.js");
const targetSocial = path.join(publicDir, "social-links.js");
if (fs.existsSync(bundledSocial) && path.resolve(bundledSocial) !== path.resolve(targetSocial)) {
  fs.copyFileSync(bundledSocial, targetSocial);
  console.log(`[COPIED] social-links.js -> ${targetSocial}`);
}

// 2. Wire and cache-bust social-links.js?v=2 in all 5 public HTML pages
const FOOTER_SNIPPET = '  <div data-social-links class="flex justify-center gap-5 mt-4"></div>\n';
const SCRIPT_SNIPPET = '  <script src="./social-links.js?v=2" defer></script>\n';

for (const file of PAGES) {
  const filePath = path.join(publicDir, file);
  if (!fs.existsSync(filePath)) {
    console.warn(`[SKIP] Not found: ${file}`);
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

// 3. Fix package.json inside /httpdocs if start/dev mistakenly references node httpdocs/server.js
const pkgPath = path.join(appRoot, "package.json");
if (fs.existsSync(pkgPath)) {
  try {
    const pkgRaw = fs.readFileSync(pkgPath, "utf8");
    const pkg = JSON.parse(pkgRaw);
    let pkgChanged = false;

    if (pkg.main === "httpdocs/server.js") {
      pkg.main = "server.js";
      pkgChanged = true;
    }
    if (pkg.scripts) {
      for (const key of ["start", "dev"]) {
        if (typeof pkg.scripts[key] === "string" && pkg.scripts[key].includes("node httpdocs/server.js")) {
          pkg.scripts[key] = pkg.scripts[key].replace(/node httpdocs\/server\.js/g, "node server.js");
          pkgChanged = true;
        }
      }
    }

    if (pkgChanged) {
      fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
      console.log(`[FIXED] Updated ${pkgPath} paths for Plesk Application Root (/httpdocs) -> server.js`);
    } else {
      console.log(`[OK] ${pkgPath} script paths look good.`);
    }
  } catch (err) {
    console.warn(`[WARN] Could not parse ${pkgPath}: ${err.message}`);
  }
}

console.log("\nDone! Next steps:");
console.log("  1. Remove helper files: rm apply-plesk-update.js PLESK_INSTRUCTIONS.md");
console.log("  2. In Plesk -> Node.js, click 'Restart App' so Passenger picks up any changes.");
console.log("  3. From your repo root, commit and push only your site files:");
console.log('     git add httpdocs/public/ httpdocs/package.json');
console.log('     git commit -m "Update social links and Plesk /httpdocs script paths"');
console.log("     git push");
