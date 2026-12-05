# EASE AFRICA Social Links Setup

## Quick Apply (Automatic)
1. Unzip this archive into your `easeafricawebsite/` repository root (so `social-links.js` lands in `httpdocs/public/social-links.js`).
2. Run:
   ```bash
   node apply-social-links.js
   ```
3. (Optional) Add the Connect block inside `#contact` in `httpdocs/public/index.html` right below Telephone:
   ```html
   <div>
     <span class="font-semibold block mb-1">Connect:</span>
     <div data-social-links data-social-labels="true" class="flex flex-wrap gap-4"></div>
   </div>
   ```
4. Remove the temporary helper files before committing:
   ```bash
   rm apply-social-links.js APPLY_CHANGES.md
   ```
5. Commit and push:
   ```bash
   git add httpdocs/public/
   git commit -m "Add LinkedIn and centralized social links"
   git push
   ```

## Adding Facebook, X, Instagram, Discord, or TikTok Later
Open `httpdocs/public/social-links.js` and paste each profile URL into the matching `url: ""` field. Empty URLs stay hidden automatically.
