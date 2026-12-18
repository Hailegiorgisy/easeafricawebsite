(() => {
  const SOCIAL_LINKS = [
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/easeafrica/",
      color: "#0A66C2",
      svg: '<path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>'
    },
    {
      name: "X",
      url: "https://x.com/easeafrica2022",
      color: "#0f172a",
      svg: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>'
    },
    {
      name: "Instagram",
      url: "https://www.instagram.com/easeafrica2022/",
      color: "#E4405F",
      svg: '<path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>'
    },
    {
      name: "Discord",
      url: "https://discord.gg/easeafrica",
      color: "#5865F2",
      svg: '<path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z"/>'
    },
    {
      name: "Facebook",
      url: "",
      color: "#1877F2",
      svg: '<path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>'
    },
    {
      name: "TikTok",
      url: "",
      color: "#000000",
      svg: '<path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"/>'
    }
  ];

  const active = SOCIAL_LINKS.filter((item) => item.url.trim() !== "");
  if (!active.length) return;

  // Inject clean hover styles once
  if (!document.getElementById("social-links-style")) {
    const style = document.createElement("style");
    style.id = "social-links-style";
    style.textContent = `
      [data-social-links] {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
      }
      .ea-social-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-width: 42px;
        height: 42px;
        padding: 0 10px;
        border-radius: 9999px;
        background: var(--ea-social-bg, #0f4044);
        color: #ffffff !important;
        text-decoration: none !important;
        font-size: 14px;
        font-weight: 600;
        line-height: 1;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16);
        transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
      }
      .ea-social-btn--labeled {
        padding: 0 16px 0 12px;
      }
      .ea-social-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 14px rgba(15, 23, 42, 0.24);
        opacity: 0.94;
      }
      .ea-social-btn svg {
        width: 22px;
        height: 22px;
        display: block;
        fill: currentColor;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  document.querySelectorAll("[data-social-links]").forEach((container) => {
    const showLabels = container.dataset.socialLabels === "true";
    container.innerHTML = active
      .map(
        ({ name, url, color, svg }) => `
        <a href="${url}" target="_blank" rel="noopener noreferrer"
           aria-label="EASE AFRICA on ${name}"
           title="${name}"
           class="ea-social-btn${showLabels ? " ea-social-btn--labeled" : ""}"
           style="--ea-social-bg:${color};">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>
          ${showLabels ? `<span>${name}</span>` : ""}
        </a>`
      )
      .join("");
  });
})();