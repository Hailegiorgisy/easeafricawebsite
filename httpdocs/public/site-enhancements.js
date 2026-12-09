document.addEventListener('DOMContentLoaded', function () {
  // --- 0. INJECT SHARED HEADER & FOOTER (Removes HTML repetition) ---
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  const navLinks = [
    { href: 'index.html', text: 'Home' },
    { href: 'about.html', text: 'About & Governance' },
    { href: 'ai-solutions.html', text: 'AI Solutions' },
    { href: 'consultancy.html', text: 'Consultancy' },
    { href: 'programs.html', text: 'Programs & Impact' }
  ];

  const navHTML = navLinks.map(link => {
    const isActive = currentPage === link.href ? ' aria-current="page"' : '';
    return `<a href="${link.href}"${isActive}>${link.text}</a>`;
  }).join('');

  const headerHTML = `
    <header class="site-header">
      <div class="site-header-inner">
        <a class="site-brand" href="index.html">
          <img src="./Ease Africa_files/easeafrica-logo.png" alt="EASE AFRICA">
          <span class="site-brand-copy"><strong>EASE AFRICA</strong><small>Health AI & Public Health</small></span>
        </a>
        <button class="site-menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation">
          <span class="site-menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
          <span data-menu-label>Menu</span>
        </button>
        <nav class="site-nav" id="primary-navigation" aria-label="Primary navigation">
          ${navHTML}
          <a href="#contact" class="site-nav-cta">Partner with us</a>
        </nav>
      </div>
    </header>
  `;

  const footerHTML = `
    <footer class="site-footer">
      <div class="site-footer-inner">
        <strong>EASE AFRICA — Healthy African Families</strong>
        <p>Addis Ababa, Ethiopia · <a href="mailto:admin@easeafrica.org.et">admin@easeafrica.org.et</a></p>
        <nav aria-label="Footer navigation">
          ${navHTML}
          <a href="/admin">Portal login</a>
        </nav>
        <!-- Social Links Container -->
        <div data-social-links data-social-labels="true" class="flex flex-wrap gap-4 mt-4 justify-center"></div>
        <p>© <span data-current-year>2026</span> EASE AFRICA. All rights reserved.</p>
      </div>
    </footer>
  `;

  const headerContainer = document.getElementById('shared-header');
  if (headerContainer) headerContainer.innerHTML = headerHTML;

  const footerContainer = document.getElementById('shared-footer');
  if (footerContainer) footerContainer.innerHTML = footerHTML;
  // ------------------------------------------------------------------

  // ... (Keep all the rest of your existing site-enhancements.js code below this) ...