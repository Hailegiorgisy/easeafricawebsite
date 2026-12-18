# EASE AFRICA Social Media Links Update

Active accounts included in `httpdocs/public/social-links.js`:
- **LinkedIn:** `https://www.linkedin.com/in/easeafrica/`
- **X:** `https://x.com/easeafrica2022`
- **Instagram:** `https://www.instagram.com/easeafrica2022/`
- **Discord:** `https://discord.gg/easeafrica` *(replace with your server invite code if different)*
- **Facebook / TikTok:** left blank (`""`) so they stay hidden until you add URLs.

## Steps to Apply
1. Unzip into your `easeafricawebsite/` root folder (overwrite `httpdocs/public/social-links.js` when prompted).
2. Run:
   ```bash
   node apply-social-links.js
   ```
3. Clean up the temporary helper files:
   ```bash
   rm apply-social-links.js APPLY_SOCIAL_LINKS.md
   ```
4. Commit and push:
   ```bash
   git add httpdocs/public/
   git commit -m "Update social media links (LinkedIn, X, Instagram, Discord)"
   git push
   ```
