# EASE AFRICA Plesk Update (`/httpdocs`)

Matches your Plesk Node.js configuration:
- **Node.js Version:** `20.20.2`
- **Application Root:** `/httpdocs`
- **Document Root:** `/httpdocs/public`
- **Application Startup File:** `.plesk.startup.cjs`

## What This Updates
1. Places `social-links.js` in `/httpdocs/public/social-links.js` with **LinkedIn** (`easeafrica`), **X** (`easeafrica2022`), **Instagram** (`easeafrica2022`), and **Discord** (`easeafrica`) active (Facebook and TikTok left blank until ready).
2. Wires and cache-busts (`?v=2`) the footer social links across all 5 HTML pages (`index.html`, `about.html`, `ai-solutions.html`, `consultancy.html`, `programs.html`).
3. Fixes `/httpdocs/package.json` if `start`/`dev` still points to `node httpdocs/server.js` instead of `node server.js` relative to `/httpdocs`.

## Steps to Apply
1. Unzip this archive directly into **`/httpdocs`** (your Plesk Application Root).
2. Run:
   ```bash
   node apply-plesk-update.js
   ```
3. Delete the temporary helper files:
   ```bash
   rm apply-plesk-update.js PLESK_INSTRUCTIONS.md
   ```
4. In **Plesk → Node.js**, click **Restart App**.
5. Commit and push cleanly from your Git repo root:
   ```bash
   git add httpdocs/public/ httpdocs/package.json
   git commit -m "Update social links and Plesk /httpdocs script paths"
   git push
   ```
